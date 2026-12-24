import { useMemo, type ReactNode } from 'react';
import { CatalogProvider, createCatalog, useContent } from '@/api';
import { AppFrame } from '@/ui';
import { ConnectionLostScreen } from './ConnectionLostScreen';
import { LoadingScreen } from './LoadingScreen';

/** Nothing below it runs before the content is there. */
export function CatalogGate({ children }: { children: ReactNode }) {
  const { data, error, isFetching, refetch } = useContent();
  const catalog = useMemo(() => data && createCatalog(data), [data]);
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
