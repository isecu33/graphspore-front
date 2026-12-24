import { call } from './client';
import { apiUrl } from './config';
import { ApiError } from './errors';
import { loadEngine } from './offline/loadEngine';
import { readFile, type PackRecord } from './offline/packStore';
import { withFullUrls } from './offline/photoUrls';
import type { Content, Graph, Identification, Language, Media, Preview, PreviewInput, SessionInput } from './types';

/** Who answers. Everything on screen comes from the same source, so that two versions are never mixed. */
export interface Source {
  /** Part of the key of every query. */
  id: string;
  isDevice: boolean;
  content: (lang: Language, signal: AbortSignal) => Promise<Content>;
  media: (signal: AbortSignal) => Promise<Media>;
  identify: (session: SessionInput, lang: Language, signal: AbortSignal) => Promise<Identification>;
  preview: (request: PreviewInput, lang: Language, signal: AbortSignal) => Promise<Preview>;
  graph: (session: SessionInput, signal: AbortSignal) => Promise<Graph>;
}

export const networkSource: Source = {
  id: 'network',
  isDevice: false,
  content: (lang, signal) =>
    call((api, s) => api.GET('/v1/content', { params: { query: { lang } }, signal: s }), signal),
  media: async (signal) => withFullUrls(await call((api, s) => api.GET('/v1/media', { signal: s }), signal), apiUrl()),
  identify: (body, lang, signal) =>
    call((api, s) => api.POST('/v1/identify', { params: { query: { lang } }, body, signal: s }), signal),
  preview: (body, lang, signal) =>
    call((api, s) => api.POST('/v1/identify/preview', { params: { query: { lang } }, body, signal: s }), signal),
  graph: (body, signal) => call((api, s) => api.POST('/v1/identify/graph', { body, signal: s }), signal),
};

/** The engine on the phone failed. The network has to answer instead. */
export class DeviceEngineError extends Error {
  override readonly name = 'DeviceEngineError';
}

const INVALID_SESSION = 'InvalidSessionError';
const HTTP_BAD_REQUEST = 400;

/** The engine answers at once. Here its answers and errors become those of a request. */
function run<Answer>(answer: () => Answer): Promise<Answer> {
  try {
    return Promise.resolve(answer());
  } catch (error) {
    const { name, message } = error instanceof Error ? error : { name: '', message: String(error) };
    return Promise.reject(
      name === INVALID_SESSION
        ? new ApiError('request', message, HTTP_BAD_REQUEST)
        : new DeviceEngineError(message, { cause: error }),
    );
  }
}

/** Reads the whole guide into memory, so that nothing that happens to the storage later can break an open mushroom. */
export async function openDeviceSource(record: PackRecord): Promise<Source> {
  const { version, apiUrl: from } = record;
  const [{ createOfflineApi }, pack, es, en, media] = await Promise.all([
    loadEngine(record),
    readFile(version, 'pack.json'),
    readFile(version, 'content-es.json'),
    readFile(version, 'content-en.json'),
    readFile(version, 'media.json'),
  ]);
  const api = createOfflineApi(pack);
  const content = { es: es as Content, en: en as Content };
  const fullMedia = withFullUrls(media as Media, from);
  return {
    id: `device ${version}`,
    isDevice: true,
    content: (lang) => Promise.resolve(content[lang]),
    media: () => Promise.resolve(fullMedia),
    identify: (session, lang) => run(() => api.identify(session, lang)),
    preview: (request, lang) => run(() => api.preview(request, lang)),
    graph: (session) => run(() => api.graph(session)),
  };
}
