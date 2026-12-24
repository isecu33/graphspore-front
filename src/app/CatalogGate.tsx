import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CatalogProvider, createCatalog, useContent } from '@/api';
import { saveEmergencyNumbers } from '@/features/emergency';
import { AppFrame } from '@/ui';
import { ConnectionLostScreen } from './ConnectionLostScreen';
import { LoadingScreen } from './LoadingScreen';

/** Nothing below it runs before the content is there. */
export function CatalogGate({ children }: { children: ReactNode }) {
  const { data, error, isFetching, refetch } = useContent();
  // Another language that cannot be loaded must not take the guide and the emergency numbers away.
  const [last, setLast] = useState(data);
  if (data && data !== last) setLast(data);
  const catalog = useMemo(() => last && createCatalog(last), [last]);
  useEffect(() => {
    if (last) saveEmergencyNumbers(last);
  }, [last]);
  if (catalog) return <CatalogProvider value={catalog}>{children}</CatalogProvider>;
  return (
    <AppFrame>
      {error ? (
        <ConnectionLostScreen error={error} retrying={isFetching} onRetry={() => void refetch()} />
      ) : (
        <LoadingScreen />
      )}
    </AppFrame>
  );
}
