import type { QueryClient } from '@tanstack/react-query';
import { ApiError } from '../errors';
import { contentKey } from '../keys';
import { DeviceEngineError, networkSource, openDeviceSource, type Source } from '../source';
import type { Language, Media } from '../types';
import { downloadGuide, fetchManifest, problemOf } from './download';
import {
  readFile,
  readRecord,
  removeData,
  removeEverything,
  savedPhotoUrls,
  tidyUp,
  type PackRecord,
} from './packStore';
import { photoUrls } from './photoUrls';
import { initialState, offlineReducer, type OfflineEvent, type OfflineState } from './state';

const LANGUAGES: readonly Language[] = ['es', 'en'];
/** On the first visit the service worker takes a moment to be there. Without it nothing works offline. */
const WORKER_TIMEOUT_MS = 20_000;

export interface OfflineSnapshot {
  state: OfflineState;
  /** Who answers now. Null for the moment that it takes to look for a saved guide. */
  source: Source | null;
}

export interface OfflineStore {
  getSnapshot: () => OfflineSnapshot;
  subscribe: (listener: () => void) => () => void;
  /** Looks for a saved guide. Call it once, when the app starts. */
  open: () => Promise<void>;
  /** The phone has a connection again: goes on with a download that was cut, and looks for a new version. */
  cameOnline: () => void;
  download: (withLarge: boolean) => Promise<void>;
  cancel: () => void;
  remove: () => Promise<void>;
  /** Starts to use an update that is saved. Call it only when no mushroom is open. */
  adoptUpdate: () => void;
  /** After a failure of the engine on the phone: the network answers from here on. Fails when it cannot. */
  leaveDevice: (lang: Language, signal: AbortSignal) => Promise<void>;
}

const canSave = () => window.isSecureContext && 'caches' in window && 'serviceWorker' in navigator;

function workerInControl(): Promise<void> {
  const { serviceWorker } = navigator;
  if (serviceWorker.controller) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new ApiError('server', 'No service worker'));
    }, WORKER_TIMEOUT_MS);
    serviceWorker.addEventListener(
      'controllerchange',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

async function countPhotos({ version, apiUrl, withLarge }: PackRecord): Promise<OfflineState['photos']> {
  const { thumbs, large } = photoUrls((await readFile(version, 'media.json')) as Media, apiUrl);
  const wanted = withLarge ? [...thumbs, ...large] : thumbs;
  const saved = await savedPhotoUrls();
  return { saved: wanted.filter((url) => saved.has(url)).length, wanted: wanted.length };
}

/**
 * The one place that decides between the guide on the phone and the network. A source only takes over together with
 * its content, so that no screen mixes two versions.
 */
export function createOfflineStore(queryClient: QueryClient): OfflineStore {
  const supported = canSave();
  let snapshot: OfflineSnapshot = { state: initialState(supported), source: supported ? null : networkSource };
  let update: Source | null = null;
  let running: { job: AbortController; done: Promise<void> } | null = null;
  let opening: Promise<void> | null = null;
  let leaving: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const set = (next: Partial<OfflineSnapshot>) => {
    snapshot = { ...snapshot, ...next };
    for (const listener of listeners) listener();
  };
  const dispatch = (event: OfflineEvent) => {
    set({ state: offlineReducer(snapshot.state, event) });
  };

  async function switchTo(source: Source): Promise<void> {
    const signal = new AbortController().signal;
    for (const lang of LANGUAGES)
      queryClient.setQueryData(contentKey(source, lang), await source.content(lang, signal));
    update = null;
    set({ source, state: offlineReducer(snapshot.state, { type: 'adopted' }) });
  }

  async function open(): Promise<void> {
    if (!supported) return;
    let record: PackRecord | null = null;
    let photos = snapshot.state.photos;
    let source = networkSource;
    let isBroken = false;
    try {
      record = await readRecord();
      // A page that was reloaded past its service worker cannot run the engine. That is no fault of the download.
      if (record && navigator.serviceWorker.controller) {
        source = await openDeviceSource(record);
        photos = await countPhotos(record);
      }
    } catch {
      isBroken = record !== null;
      source = networkSource;
    }
    const isPersisted = await askStorage('persisted');
    dispatch({ type: 'opened', record, photos, isBroken, isPersisted });
    if (source.isDevice) await switchTo(source);
    else set({ source });
    void checkOffer();
    if (record && !isBroken) await tidy(record).catch(() => undefined);
  }
  async function tidy(record: PackRecord): Promise<void> {
    const { thumbs, large } = photoUrls((await readFile(record.version, 'media.json')) as Media, record.apiUrl);
    await tidyUp(record.version, [...thumbs, ...large]);
  }

  async function checkOffer(): Promise<void> {
    try {
      dispatch({ type: 'offered', offer: await fetchManifest(new AbortController().signal) });
    } catch (error) {
      dispatch({ type: 'offerFailed', error: error instanceof ApiError ? error.kind : 'server' });
    }
  }

  async function takeOver(record: PackRecord): Promise<void> {
    const { source } = snapshot;
    dispatch({ type: 'dataSaved', record });
    const next = await openDeviceSource(record).catch((cause: unknown) => {
      dispatch({ type: 'broke' });
      throw new DeviceEngineError('The saved guide does not open', { cause });
    });
    if (next.id === source?.id) return;
    // The first download is of the version that the network already shows. An update could change the open step.
    if (!source?.isDevice) {
      await switchTo(next);
      return;
    }
    update = next;
    dispatch({ type: 'waited' });
  }

  function download(withLarge: boolean): Promise<void> {
    if (!running) {
      const job = new AbortController();
      const done = runDownload(job, withLarge).finally(() => {
        running = null;
      });
      running = { job, done };
    }
    return running.done;
  }
  async function runDownload(job: AbortController, withLarge: boolean): Promise<void> {
    const { record, isBroken } = snapshot.state;
    dispatch({ type: 'started', withLarge });
    try {
      dispatch({ type: 'persisted', isPersisted: await askStorage('persist') });
      await workerInControl();
      job.signal.throwIfAborted();
      if (isBroken) await removeData();
      const photos = await downloadGuide({
        withLarge,
        current: isBroken ? null : record,
        signal: job.signal,
        onProgress: (done, total) => {
          if (!job.signal.aborted) dispatch({ type: 'progressed', done, total });
        },
        onDataSaved: takeOver,
      });
      dispatch({ type: 'finished', photos });
    } catch (error) {
      const saved = snapshot.state.record;
      const photos = saved ? await countPhotos(saved).catch(() => snapshot.state.photos) : snapshot.state.photos;
      const isOwnFault = job.signal.aborted || error instanceof DeviceEngineError;
      dispatch({ type: 'stopped', problem: isOwnFault ? null : problemOf(error), photos });
    }
    void checkOffer();
  }

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    open: () => (opening ??= open()),
    cameOnline: () => {
      const { state } = snapshot;
      if (!supported || !state.isOpen) return;
      if (state.problem === 'connection') void download(state.withLarge);
      else void checkOffer();
    },
    download,
    cancel: () => {
      running?.job.abort();
    },
    remove: async () => {
      running?.job.abort();
      // What it was saving would come back after the removal.
      await running?.done;
      await removeEverything();
      // What is open goes on from memory. The next start uses the network.
      dispatch({ type: 'removed' });
    },
    adoptUpdate: () => {
      if (update) void switchTo(update);
    },
    leaveDevice: (lang, signal) => {
      leaving ??= (async () => {
        const content = await networkSource.content(lang, signal);
        queryClient.setQueryData(contentKey(networkSource, lang), content);
        update = null;
        dispatch({ type: 'broke' });
        set({ source: networkSource });
      })().finally(() => {
        leaving = null;
      });
      return leaving;
    },
  };
}

/** Not every browser has these, and some refuse. The download works anyway. */
async function askStorage(question: 'persist' | 'persisted'): Promise<boolean> {
  try {
    return (await (navigator.storage as Partial<StorageManager>)[question]?.()) ?? false;
  } catch {
    return false;
  }
}

/** For a tree without a provider, such as most tests: today's behaviour, always the network. */
export const networkOnlyStore: OfflineStore = {
  getSnapshot: (() => {
    const snapshot: OfflineSnapshot = { state: initialState(false), source: networkSource };
    return () => snapshot;
  })(),
  subscribe: () => () => undefined,
  open: () => Promise.resolve(),
  cameOnline: () => undefined,
  download: () => Promise.resolve(),
  cancel: () => undefined,
  remove: () => Promise.resolve(),
  adoptUpdate: () => undefined,
  leaveDevice: () => Promise.resolve(),
};
