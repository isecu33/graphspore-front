/** The downloaded guide in Cache Storage: its files by version, one record that says which version counts, and photos. */
import type { OfflineManifest } from '../types';
import { DATA_CACHE, PHOTO_CACHE, SAVED_PATH } from './names';

/** Raise it when this app needs something that older downloads lack. They then have to be downloaded again. */
export const PACK_FORMAT = 1;

export interface PackRecord {
  format: number;
  version: string;
  /** Address of the API it came from. The photos are saved under it. */
  apiUrl: string;
  /** ISO date. */
  savedAt: string;
  withLarge: boolean;
  bytes: OfflineManifest['bytes'];
}

const CONTENT_TYPES = {
  'engine.js': 'text/javascript',
  'pack.json': 'application/json',
  'content-es.json': 'application/json',
  'content-en.json': 'application/json',
  'media.json': 'application/json',
};
export type PackFile = keyof typeof CONTENT_TYPES;
export type PackFiles = Record<PackFile, Blob>;
export const PACK_FILES = Object.keys(CONTENT_TYPES) as PackFile[];

const RECORD = `${SAVED_PATH}record.json`;
const folderOf = (version: string) => `${SAVED_PATH}${version}/`;
export const addressOf = (version: string, file: PackFile) => folderOf(version) + file;

const openData = () => caches.open(DATA_CACHE);
const openPhotos = () => caches.open(PHOTO_CACHE);

function isRecord(value: unknown): value is PackRecord {
  if (typeof value !== 'object' || value === null) return false;
  const { format, version, apiUrl, savedAt, bytes } = value as Partial<Record<keyof PackRecord, unknown>>;
  return (
    format === PACK_FORMAT &&
    typeof version === 'string' &&
    typeof apiUrl === 'string' &&
    typeof savedAt === 'string' &&
    typeof bytes === 'object' &&
    bytes !== null
  );
}

export async function readRecord(): Promise<PackRecord | null> {
  const saved = await (await openData()).match(RECORD);
  const value: unknown = await saved?.json().catch(() => null);
  return isRecord(value) ? value : null;
}

const json = (value: unknown) =>
  new Response(JSON.stringify(value), { headers: { 'content-type': 'application/json' } });

/** The record comes last: until then the version before it counts, and a cut never leaves half a guide in use. */
export async function savePack(record: PackRecord, files: PackFiles): Promise<void> {
  const cache = await openData();
  for (const file of PACK_FILES) {
    // A new answer without the address of the API, so that the engine counts as a script of this site.
    const answer = new Response(files[file], { headers: { 'content-type': CONTENT_TYPES[file] } });
    await cache.put(addressOf(record.version, file), answer);
  }
  await saveRecord(record);
}
export async function saveRecord(record: PackRecord): Promise<void> {
  await (await openData()).put(RECORD, json(record));
}

export async function readFile(version: string, file: PackFile): Promise<unknown> {
  const saved = await (await openData()).match(addressOf(version, file));
  if (!saved) throw new Error(`${file} of ${version} is not saved`);
  return saved.json();
}
export async function hasAllFiles(version: string): Promise<boolean> {
  const cache = await openData();
  const saved = await Promise.all(PACK_FILES.map((file) => cache.match(addressOf(version, file))));
  return saved.every(Boolean);
}

export async function savedPhotoUrls(): Promise<Set<string>> {
  return new Set((await (await openPhotos()).keys()).map(({ url }) => url));
}
export async function savePhoto(url: string, photo: Response): Promise<void> {
  await (await openPhotos()).put(url, photo);
}

/** Removes what only older versions used. */
export async function tidyUp(version: string, photoUrls: readonly string[]): Promise<void> {
  const [data, photos] = [await openData(), await openPhotos()];
  const used = new Set(photoUrls);
  for (const request of await data.keys()) {
    const { pathname } = new URL(request.url);
    if (pathname !== RECORD && !pathname.startsWith(folderOf(version))) await data.delete(request);
  }
  for (const request of await photos.keys()) if (!used.has(request.url)) await photos.delete(request);
}
export async function removeData(): Promise<void> {
  await caches.delete(DATA_CACHE);
}
export async function removeEverything(): Promise<void> {
  await removeData();
  await caches.delete(PHOTO_CACHE);
}
