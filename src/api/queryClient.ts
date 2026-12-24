import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './errors';

const RETRIES = 2;

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // "online" would wait in silence without a connection. We want the error, to be able to say it.
        networkMode: 'always',
        refetchOnReconnect: true,
        refetchOnWindowFocus: false,
        retry: (failures, error) => failures < RETRIES && !(error instanceof ApiError && error.kind === 'request'),
        retryDelay: (attempt) => 500 * 2 ** attempt,
      },
    },
  });
}
