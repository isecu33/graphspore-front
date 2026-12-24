import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './errors';
import { DeviceEngineError } from './source';

const RETRIES = 2;

/** The same question would fail again. After a failure of the engine another query asks the network. */
const isFinal = (error: Error) =>
  error instanceof DeviceEngineError || (error instanceof ApiError && error.kind === 'request');

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // "online" would wait in silence without a connection. We want the error, to be able to say it.
        networkMode: 'always',
        refetchOnReconnect: true,
        refetchOnWindowFocus: false,
        retry: (failures, error) => failures < RETRIES && !isFinal(error),
        retryDelay: (attempt) => 500 * 2 ** attempt,
      },
    },
  });
}
