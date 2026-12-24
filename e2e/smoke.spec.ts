import { expect, test } from '@playwright/test';
import { content } from '../src/test/fixtures/content';
import { media } from '../src/test/fixtures/media';
import { graph, identification, preview } from '../src/test/fixtures/results';

/** The built app in a real browser, with the same fake API as the unit tests. */
test.beforeEach(async ({ page }) => {
  await page.route('**/config.js', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: 'window.__CONFIG__ = { apiUrl: "http://api.test" };',
    }),
  );
  await page.route('http://api.test/**', async (route) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    const request = route.request();
    const { pathname } = new URL(request.url());
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (pathname === '/v1/content') return route.fulfill({ headers, json: content });
    if (pathname === '/v1/media') return route.fulfill({ headers, json: media });
    if (request.method() !== 'POST') return route.fulfill({ status: 404, headers });
    const body = request.postDataJSON();
    if (pathname === '/v1/identify') return route.fulfill({ headers, json: identification(body) });
    if (pathname === '/v1/identify/graph') return route.fulfill({ headers, json: graph(body) });
    return route.fulfill({ headers, json: preview(body.stepId, body.choice) });
  });
});

test('opens and fits the phone', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
});

test('says when there is no connection', async ({ page }) => {
  await page.route('http://api.test/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /No connection|Sin conexión/ })).toBeVisible();
});
