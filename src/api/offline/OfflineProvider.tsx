import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { OfflineContext } from './context';
import { createOfflineStore } from './offlineStore';

/** Looks for a saved guide when the app starts. Every request below it goes to that guide or to the network. */
export function OfflineProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [store] = useState(() => createOfflineStore(queryClient));
  useEffect(() => {
    void store.open();
    window.addEventListener('online', store.cameOnline);
    return () => {
      window.removeEventListener('online', store.cameOnline);
    };
  }, [store]);
  return <OfflineContext value={store}>{children}</OfflineContext>;
}
