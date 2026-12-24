/** Address of a running GraphSpore API. Without it only the smoke tests run, with a fake API. */
export const apiUrl = process.env.E2E_API_URL?.replace(/\/+$/, '');
