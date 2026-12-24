declare global {
  interface Window {
    /** Written by /config.js, which the server can change without a new build. */
    __CONFIG__?: { apiUrl?: string };
  }
}

/** Address of the API without a slash at the end. Without configuration it is this same site. */
export function apiUrl(): string {
  const url = window.__CONFIG__?.apiUrl || import.meta.env.VITE_API_URL || window.location.origin;
  return url.replace(/\/+$/, '');
}
