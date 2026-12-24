/// <reference lib="webworker" />
/**
 * Service worker: keeps the app itself, and answers with what the person downloaded. It never saves answers of the
 * API by itself: src/api/offline decides what is saved, and which version counts.
 */
import { cacheNames, clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { NetworkFirst } from 'workbox-strategies';
import { DATA_CACHE, PHOTO_CACHE, PHOTO_PATH, SAVED_PATH, SKIP_WAITING } from '../api/offline/names';

declare const self: ServiceWorkerGlobalScope;

const CONFIG_PATH = '/config.js';
/** With one bar of coverage the app must not wait for long. */
const CONFIG_TIMEOUT_S = 2;

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
// The first visit counts too. A later version waits until every window is closed or the person asks for it.
clientsClaim();
self.addEventListener('message', ({ data }) => {
  if (data === SKIP_WAITING) void self.skipWaiting();
});

registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/healthz$/, /\.\w+$/] }));

// The address of the API can change without a new build, so the saved copy is only for when there is no answer.
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheNames.runtime).then((cache) => cache.add(CONFIG_PATH)));
});
registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname === CONFIG_PATH,
  new NetworkFirst({ cacheName: cacheNames.runtime, networkTimeoutSeconds: CONFIG_TIMEOUT_S }),
);

registerRoute(
  ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith(SAVED_PATH),
  async ({ request }) =>
    (await caches.match(request, { cacheName: DATA_CACHE, ignoreSearch: true })) ?? new Response(null, { status: 404 }),
);

// Only pictures on a page: the download itself has to reach the network.
registerRoute(
  ({ url, request }) => request.destination === 'image' && url.pathname.includes(PHOTO_PATH),
  async ({ request }) => (await caches.match(request, { cacheName: PHOTO_CACHE, ignoreVary: true })) ?? fetch(request),
);
