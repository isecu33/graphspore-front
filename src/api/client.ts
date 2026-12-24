import createClient, { type Client } from 'openapi-fetch';
import { apiUrl } from './config';
import { ApiError, errorForStatus } from './errors';
import type { paths } from './schema';

const TIMEOUT_MS = 15_000;

let client: Client<paths> | undefined;
/** Made on first use, when /config.js has already run. */
function getClient(): Client<paths> {
  // The global fetch is looked up for each request, so that tests can replace it.
  client ??= createClient<paths>({ baseUrl: apiUrl(), fetch: (request) => fetch(request) });
  return client;
}

interface Result<Data> {
  data?: Data;
  error?: unknown;
  response: Response;
}

/** Runs one request and turns every way of failing into an ApiError. */
export async function call<Data>(
  request: (client: Client<paths>, signal: AbortSignal) => Promise<Result<Data>>,
  signal: AbortSignal,
): Promise<Data> {
  let result: Result<Data>;
  try {
    result = await request(getClient(), AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]));
  } catch (error) {
    if (signal.aborted) throw error;
    throw new ApiError('offline', error instanceof Error ? error.message : 'No answer');
  }
  if (result.data === undefined) {
    throw errorForStatus(result.response.status, `The API answered ${result.response.status}`);
  }
  return result.data;
}
