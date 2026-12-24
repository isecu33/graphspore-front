/** Address of a running GraphSpore API. Without it only the smoke tests run, with a fake API. */
export const apiUrl = process.env.E2E_API_URL?.replace(/\/+$/, '');

/** The address that the app is served with. Without an API nothing answers there: the smoke tests catch its requests. */
export const servedApiUrl = apiUrl ?? 'http://api.test';
