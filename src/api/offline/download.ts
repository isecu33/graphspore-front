import { call } from '../client';
import { apiUrl } from '../config';
import { ApiError, errorForStatus } from '../errors';
import type { Media, OfflineManifest } from '../types';
import { photoUrls } from './photoUrls';
import {
  hasAllFiles,
  PACK_FORMAT,
  readFile,
  savedPhotoUrls,
  savePack,
  savePhoto,
  saveRecord,
  type PackFiles,
  type PackRecord,
} from './packStore';
import type { DownloadProblem, OfflineState } from './state';

const FILE_TIMEOUT_MS = 60_000;
const PHOTOS_AT_ONCE = 6;
/** The server can change its version while the files arrive. More than once in a row is a fault. */
const ATTEMPTS = 2;

class NotEnoughSpaceError extends Error {}

export const fetchManifest = (signal: AbortSignal): Promise<OfflineManifest> =>
  call((api, s) => api.GET('/v1/offline', { signal: s }), signal);

/** One file, with the same errors as any other request. */
async function fetchFile(url: string, signal: AbortSignal, cache?: RequestCache): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(FILE_TIMEOUT_MS)]), cache });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new ApiError('offline', `No answer from ${url}`);
  }
  if (!response.ok) throw errorForStatus(response.status, `${url} answered ${response.status}`);
  return response;
}

async function fetchFiles(manifest: OfflineManifest, signal: AbortSignal): Promise<PackFiles> {
  const file = async (path: string) => {
    // Most of these addresses carry no version: the browser could still have the content of an older one.
    const response = await fetchFile(new URL(path, `${apiUrl()}/`).href, signal, 'no-cache');
    try {
      return await response.blob();
    } catch (error) {
      if (signal.aborted) throw error;
      throw new ApiError('offline', `${path} was cut`);
    }
  };
  const [engine, pack, contentEs, contentEn, media] = await Promise.all([
    file(manifest.engineUrl),
    file(manifest.packUrl),
    file(manifest.contentUrls.es),
    file(manifest.contentUrls.en),
    file(manifest.mediaUrl),
  ]);
  return {
    'engine.js': engine,
    'pack.json': pack,
    'content-es.json': contentEs,
    'content-en.json': contentEn,
    'media.json': media,
  };
}

/** Files that belong together: the version has to be the same before and after they arrive. */
async function fetchWholePack(signal: AbortSignal): Promise<{ manifest: OfflineManifest; files: PackFiles }> {
  let manifest = await fetchManifest(signal);
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const files = await fetchFiles(manifest, signal);
    const now = await fetchManifest(signal);
    if (now.version === manifest.version) return { manifest, files };
    manifest = now;
  }
  throw new ApiError('server', 'The version of the guide keeps changing');
}

async function checkSpace(bytes: number): Promise<void> {
  // Older browsers cannot tell. There a full phone shows when saving fails.
  const { quota, usage = 0 } = (await (navigator.storage as Partial<StorageManager>).estimate?.()) ?? {};
  if (quota !== undefined && quota - usage < bytes) throw new NotEnoughSpaceError();
}

interface DownloadOptions {
  withLarge: boolean;
  /** The guide that is saved now. */
  current: PackRecord | null;
  signal: AbortSignal;
  onProgress: (done: number, total: number) => void;
  /** From here on the guide works without a connection. */
  onDataSaved: (record: PackRecord) => Promise<void>;
}

/** Saves what is missing: first the guide, then its photos. After a cut the same call goes on where it stopped. */
export async function downloadGuide(options: DownloadOptions): Promise<OfflineState['photos']> {
  const { withLarge, current, signal, onProgress, onDataSaved } = options;
  const offer = await fetchManifest(signal);
  const totalOf = ({ data, thumbs, photos }: OfflineManifest['bytes']) => data + thumbs + (withLarge ? photos : 0);
  onProgress(0, totalOf(offer.bytes));

  const isSaved = current?.version === offer.version && (await hasAllFiles(offer.version));
  let record: PackRecord;
  if (isSaved) {
    record = { ...current, withLarge };
    await saveRecord(record);
  } else {
    await checkSpace(offer.bytes.data);
    const { manifest, files } = await fetchWholePack(signal);
    record = {
      format: PACK_FORMAT,
      version: manifest.version,
      apiUrl: apiUrl(),
      savedAt: new Date().toISOString(),
      withLarge,
      bytes: manifest.bytes,
    };
    signal.throwIfAborted();
    await savePack(record, files);
  }
  await onDataSaved(record);

  const { bytes } = record;
  const media = (await readFile(record.version, 'media.json')) as Media;
  const saved = await savedPhotoUrls();
  const sizes = photoUrls(media, record.apiUrl);
  const jobs = [
    ...sizes.thumbs.map((url) => ({ url, size: bytes.thumbs / sizes.thumbs.length })),
    ...(withLarge ? sizes.large.map((url) => ({ url, size: bytes.photos / sizes.large.length })) : []),
  ];
  const missing = jobs.filter(({ url }) => !saved.has(url));
  const total = totalOf(bytes);
  const left = missing.reduce((sum, { size }) => sum + size, 0);
  let done = total - left;
  onProgress(done, total);
  await checkSpace(left);
  const lost = await savePhotos(missing, signal, (size) => {
    done += size;
    onProgress(done, total);
  });
  return { saved: jobs.length - lost, wanted: jobs.length };
}

/** Gives how many could not be had. One photo that the server lacks does not stop the others, a cut does. */
async function savePhotos(
  photos: readonly { url: string; size: number }[],
  signal: AbortSignal,
  onSaved: (size: number) => void,
): Promise<number> {
  const queue = photos.values();
  const stop = new AbortController();
  const either = AbortSignal.any([signal, stop.signal]);
  let lost = 0;
  const work = async () => {
    for (const { url, size } of queue) {
      either.throwIfAborted();
      try {
        const photo = await fetchFile(url, either);
        await savePhoto(url, photo);
      } catch (error) {
        if (either.aborted) throw error;
        if (!(error instanceof ApiError) || error.kind !== 'request') throw error;
        lost++;
      }
      onSaved(size);
    }
  };
  try {
    await Promise.all(Array.from({ length: PHOTOS_AT_ONCE }, work));
  } catch (error) {
    // The other requests must not go on in the background.
    stop.abort();
    throw error;
  }
  return lost;
}

export function problemOf(error: unknown): DownloadProblem {
  if (error instanceof NotEnoughSpaceError) return 'space';
  if ((error as Partial<Error> | null)?.name === 'QuotaExceededError') return 'space';
  if (error instanceof ApiError) return error.kind === 'offline' ? 'connection' : 'server';
  // The body of an answer that is cut while it is saved ends in a plain TypeError.
  return 'connection';
}
