import { defineConfig, devices } from '@playwright/test';
import { apiUrl, servedApiUrl } from './e2e/support/env';

const port = Number(process.env.E2E_PORT ?? 4173);
const outDir = 'node_modules/.cache/e2e';
const phone = (width: number, height: number) => ({
  ...devices['Pixel 7'],
  viewport: { width, height },
  screen: { width, height },
  deviceScaleFactor: 2,
});

export default defineConfig({
  testDir: 'e2e',
  // e2e/full needs the real API, which lives in another repository.
  testIgnore: apiUrl ? undefined : 'full/**',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://localhost:${port}`,
    locale: 'es-ES',
    // The 3D models stand still: turning them without a graphics card takes the time of the tests.
    contextOptions: { reducedMotion: 'reduce' },
    // Playwright cannot see the requests that a service worker answers. e2e/full/offline.spec.ts allows it.
    serviceWorkers: 'block',
    // Recording every test would cost a good part of their time. Use --trace on to look into a fault.
    trace: 'on-first-retry',
    // Lets a machine with Chrome run the tests without downloading a browser: PLAYWRIGHT_CHANNEL=chrome
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  projects: [
    { name: 'phone', use: phone(390, 844) },
    // A small phone changes how the screens fit, not what the guide decides.
    { name: 'short-phone', use: phone(360, 740), testMatch: ['smoke.spec.ts', 'full/screens.spec.ts'] },
  ],
  webServer: {
    // Not `vite preview`, which has none of the headers of production.
    command: `npx vite build --outDir ${outDir} && npx tsx e2e/support/server.ts ${outDir} ${port} ${servedApiUrl}`,
    port,
    // A server left from before would serve an old build, perhaps with the address of another API.
    reuseExistingServer: false,
  },
});
