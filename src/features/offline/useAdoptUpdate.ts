import { useEffect } from 'react';
import { useOffline } from '@/api';
import { useSession } from '@/features/session';

/** A downloaded update can change the steps, so it waits until no mushroom is open. */
export function useAdoptUpdate(): void {
  const { state, adoptUpdate } = useOffline();
  const { hasProgress } = useSession();
  const canAdopt = state.isWaiting && !hasProgress;
  useEffect(() => {
    if (canAdopt) adoptUpdate();
  }, [canAdopt, adoptUpdate]);
}
