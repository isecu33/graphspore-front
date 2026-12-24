/** Registers the service worker, and notices when a new version of the app is ready to start. */
import { useSyncExternalStore } from 'react';
import { SKIP_WAITING } from '@/api';

let waiting: ServiceWorker | null = null;
const listeners = new Set<() => void>();
const setWaiting = (worker: ServiceWorker | null) => {
  waiting = worker;
  for (const listener of listeners) listener();
};

function follow(worker: ServiceWorker) {
  worker.addEventListener('statechange', () => {
    // Without a worker in control this is the first visit, and there is nothing to update.
    if (worker.state === 'installed' && navigator.serviceWorker.controller) setWaiting(worker);
    if (worker.state === 'redundant' && waiting === worker) setWaiting(null);
  });
}

export async function registerServiceWorker(): Promise<void> {
  if (!('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    if (registration.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting);
    if (registration.installing) follow(registration.installing);
    registration.addEventListener('updatefound', () => {
      if (registration.installing) follow(registration.installing);
    });
    // Browsers look for a new version when it suits them, and an installed app may stay open for days.
    if (navigator.serviceWorker.controller) await registration.update();
  } catch {
    // Private windows can refuse it, and then the app needs a connection. Without one the update waits.
  }
}

/** A new version is there. Without doing anything it starts once every window of the app was closed. */
export const useAppUpdate = (): boolean =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => waiting !== null,
  );

/** Only this window opens again. Any other one keeps its step. */
export function startNewVersion(): void {
  navigator.serviceWorker.addEventListener(
    'controllerchange',
    () => {
      window.location.reload();
    },
    { once: true },
  );
  waiting?.postMessage(SKIP_WAITING);
}
