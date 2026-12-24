import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { memoryCaches } from '@/test/cacheStorage';
import { content } from '@/test/fixtures/content';
import { identification } from '@/test/fixtures/results';
import { server } from '@/test/server';
import { contentKey } from '../keys';
import { createQueryClient } from '../queryClient';
import type { SessionInput } from '../types';
import { loadEngine } from './loadEngine';
import { createOfflineStore, type OfflineStore } from './offlineStore';
import { savedPhotoUrls } from './packStore';
import { offlineStatus } from './state';

vi.mock('./loadEngine', () => ({ loadEngine: vi.fn() }));

const input: SessionInput = {
  answers: {},
  doneActions: [],
  settings: { region: 'any', noKnife: false, noOvernight: false, askEverything: false, atHome: false },
};
const { signal } = new AbortController();
let version: string;
let photoRequests: string[];

const engine = (identify = () => identification(input)) => ({
  createOfflineApi: () => ({ identify, preview: vi.fn(), graph: vi.fn() }),
});
const status = (store: OfflineStore) => offlineStatus(store.getSnapshot().state);
const sourceId = (store: OfflineStore) => store.getSnapshot().source?.id;
async function openStore() {
  const queryClient = createQueryClient();
  const store = createOfflineStore(queryClient);
  await store.open();
  await vi.waitFor(() => {
    expect(store.getSnapshot().state.offer ?? store.getSnapshot().state.offerError).not.toBeNull();
  });
  return { store, queryClient };
}

beforeEach(() => {
  version = 'one';
  photoRequests = [];
  vi.stubGlobal('caches', memoryCaches());
  vi.stubGlobal('isSecureContext', true);
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: { controller: {} } });
  Object.defineProperty(navigator, 'storage', {
    configurable: true,
    value: {
      estimate: () => Promise.resolve({ quota: 1000, usage: 0 }),
      persist: () => Promise.resolve(true),
      persisted: () => Promise.resolve(false),
    },
  });
  vi.mocked(loadEngine).mockReset().mockResolvedValue(engine());
  server.use(
    http.get('*/v1/offline', () =>
      HttpResponse.json({
        version,
        engineUrl: `/v1/offline/${version}/engine.js`,
        packUrl: `/v1/offline/${version}/pack.json`,
        contentUrls: { es: '/v1/content?lang=es', en: '/v1/content?lang=en' },
        mediaUrl: '/v1/media',
        bytes: { data: 10, thumbs: 30, photos: 60 },
      }),
    ),
    http.get('*/v1/offline/:version/engine.js', () => HttpResponse.text('')),
    http.get('*/v1/offline/:version/pack.json', () => HttpResponse.json({})),
    http.get('*/media/photos/:size/:name', ({ request }) => {
      photoRequests.push(request.url);
      return HttpResponse.text('photo');
    }),
  );
});
afterEach(() => {
  Reflect.deleteProperty(navigator, 'serviceWorker');
  Reflect.deleteProperty(navigator, 'storage');
  vi.unstubAllGlobals();
});

it('uses the network until a guide is saved, and then the phone, together with its content', async () => {
  const { store, queryClient } = await openStore();
  expect(sourceId(store)).toBe('network');
  expect(status(store)).toBe('absent');
  await store.download(false);
  expect(status(store)).toBe('ready');
  expect(store.getSnapshot().state.isPersisted).toBe(true);
  const { source } = store.getSnapshot();
  expect(source?.id).toBe('device one');
  expect(queryClient.getQueryData(contentKey(source, 'en'))).toMatchObject({ version: content.version });
  expect(photoRequests).toHaveLength(3);
  expect(photoRequests.every((url) => url.includes('/thumb/'))).toBe(true);
});

it('opens the saved guide without any connection', async () => {
  await (await openStore()).store.download(false);
  server.use(http.all('*', () => HttpResponse.error()));
  const { store } = await openStore();
  expect(sourceId(store)).toBe('device one');
  expect(status(store)).toBe('ready');
});

it('goes on after a cut without asking for what is saved', async () => {
  const { store } = await openStore();
  server.use(http.get('*/media/photos/large/:name', () => HttpResponse.error()));
  await store.download(true);
  expect(status(store)).toBe('stopped');
  expect(store.getSnapshot().state).toMatchObject({ problem: 'connection', photos: { saved: 3, wanted: 6 } });
  expect(sourceId(store), 'the guide is ready without its photos').toBe('device one');
  server.use(http.get('*/media/photos/large/:name', () => HttpResponse.text('photo')));
  photoRequests = [];
  store.cameOnline();
  await vi.waitFor(() => {
    expect(status(store)).toBe('ready');
  });
  expect(photoRequests).toEqual([]);
  expect((await savedPhotoUrls()).size).toBe(6);
});

it('counts a photo that the server lacks as missing, and saves the others', async () => {
  const { store } = await openStore();
  server.use(http.get('*/media/photos/thumb/229358247.jpg', () => new HttpResponse(null, { status: 404 })));
  await store.download(false);
  expect(status(store)).toBe('incomplete');
  expect(store.getSnapshot().state.photos).toEqual({ saved: 2, wanted: 3 });
});

it('does not start using half a guide', async () => {
  const { store } = await openStore();
  server.use(http.get('*/v1/media', () => HttpResponse.error()));
  await store.download(false);
  expect(store.getSnapshot().state).toMatchObject({ record: null, problem: 'connection' });
  expect(sourceId(store)).toBe('network');
});

it('never joins files of two versions', async () => {
  const { store } = await openStore();
  server.use(
    http.get(
      '*/v1/media',
      () => {
        version = 'two';
        return undefined;
      },
      { once: true },
    ),
  );
  await store.download(false);
  expect(store.getSnapshot().state.record?.version).toBe('two');
});

it('says when there is no space, before and while saving', async () => {
  const { store } = await openStore();
  navigator.storage.estimate = () => Promise.resolve({ quota: 100, usage: 99 });
  await store.download(false);
  expect(store.getSnapshot().state.problem).toBe('space');
  navigator.storage.estimate = () => Promise.resolve({});
  vi.stubGlobal(
    'caches',
    memoryCaches(() => {
      throw new DOMException('full', 'QuotaExceededError');
    }),
  );
  await store.download(false);
  expect(store.getSnapshot().state.problem).toBe('space');
});

it('can be cancelled and removed', async () => {
  const { store } = await openStore();
  server.use(http.get('*/media/photos/:size/:name', () => new Promise<never>(() => undefined)));
  const done = store.download(false);
  await vi.waitFor(() => {
    expect(store.getSnapshot().state.record).not.toBeNull();
  });
  store.cancel();
  await done;
  expect(status(store)).toBe('incomplete');
  await store.remove();
  expect(status(store)).toBe('absent');
  expect(await caches.keys()).toEqual([]);
});

it('keeps an update apart until no mushroom is open', async () => {
  const { store } = await openStore();
  await store.download(false);
  version = 'two';
  store.cameOnline();
  await vi.waitFor(() => {
    expect(status(store)).toBe('outdated');
  });
  await store.download(false);
  expect(sourceId(store)).toBe('device one');
  expect(store.getSnapshot().state.isWaiting).toBe(true);
  store.adoptUpdate();
  await vi.waitFor(() => {
    expect(sourceId(store)).toBe('device two');
  });
  expect(store.getSnapshot().state.isWaiting).toBe(false);
});

it('leaves a failing engine only together with the content of the network', async () => {
  vi.mocked(loadEngine).mockResolvedValue(
    engine(() => {
      throw new TypeError('broken');
    }),
  );
  const { store, queryClient } = await openStore();
  await store.download(false);
  const { source } = store.getSnapshot();
  await expect(source?.identify(input, 'en', signal)).rejects.toMatchObject({ name: 'DeviceEngineError' });
  server.use(http.get('*/v1/content', () => HttpResponse.error(), { once: true }));
  await expect(store.leaveDevice('en', signal)).rejects.toMatchObject({ kind: 'offline' });
  expect(sourceId(store)).toBe('device one');
  await store.leaveDevice('en', signal);
  expect(sourceId(store)).toBe('network');
  expect(queryClient.getQueryData(contentKey(store.getSnapshot().source, 'en'))).toBeDefined();
  expect(status(store)).toBe('broken');
});

it('uses the network when the saved engine does not open, and tells a wrong request from a fault', async () => {
  await (await openStore()).store.download(false);
  vi.mocked(loadEngine).mockRejectedValueOnce(new Error('syntax'));
  const { store } = await openStore();
  expect(sourceId(store)).toBe('network');
  expect(status(store)).toBe('broken');

  vi.mocked(loadEngine).mockResolvedValue(
    engine(() => {
      throw Object.assign(new Error('Unknown answer'), { name: 'InvalidSessionError' });
    }),
  );
  await store.download(false);
  await expect(store.getSnapshot().source?.identify(input, 'en', signal)).rejects.toMatchObject({
    kind: 'request',
    status: 400,
  });
});
