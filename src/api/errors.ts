/** `offline`: no answer at all. `server`: it answered that it cannot. `request`: we sent something wrong. */
export type ApiErrorKind = 'offline' | 'server' | 'request';

export class ApiError extends Error {
  override readonly name = 'ApiError';
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

const TOO_MANY_REQUESTS = 429;
export function errorForStatus(status: number, message: string): ApiError {
  return new ApiError(status >= 500 || status === TOO_MANY_REQUESTS ? 'server' : 'request', message, status);
}
