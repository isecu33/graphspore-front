import type { Graph, Identification, Language, Preview, PreviewInput, SessionInput } from '../types';
import { addressOf, type PackRecord } from './packStore';

/** What the module of the API makes from its pack. It answers the same as the routes of the same name. */
export interface OfflineApi {
  identify: (session: SessionInput, lang: Language) => Identification;
  preview: (request: PreviewInput, lang: Language) => Preview;
  graph: (session: SessionInput) => Graph;
}
interface EngineModule {
  createOfflineApi: (pack: unknown) => OfflineApi;
}

/**
 * Runs the saved engine. The service worker answers this address, which is on this site, so the security policy of
 * the page needs no exception. The date makes a second download a new address: a failed module can stay remembered.
 */
export async function loadEngine({ version, savedAt }: PackRecord): Promise<EngineModule> {
  const address = `${addressOf(version, 'engine.js')}?${encodeURIComponent(savedAt)}`;
  return (await import(/* @vite-ignore */ address)) as EngineModule;
}
