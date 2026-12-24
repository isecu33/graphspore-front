import { createContext, use, useSyncExternalStore } from 'react';
import { networkOnlyStore, type OfflineSnapshot, type OfflineStore } from './offlineStore';

export const OfflineContext = createContext<OfflineStore>(networkOnlyStore);

/** The saved guide: what there is of it, who answers now, and what can be done about it. */
export function useOffline(): OfflineSnapshot & Omit<OfflineStore, 'getSnapshot' | 'subscribe'> {
  const { getSnapshot, subscribe, ...actions } = use(OfflineContext);
  return { ...useSyncExternalStore(subscribe, getSnapshot), ...actions };
}
