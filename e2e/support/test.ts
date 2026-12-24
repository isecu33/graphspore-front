import { test as base, expect } from '@playwright/test';
import type { Content } from '../../src/api';
import { apiUrl } from './env';
import { Guide } from './guide';

interface Fixtures {
  /** Drives the open mushroom through the screens. */
  guide: Guide;
  /** Set to true in a test that cuts the connection: the browser then logs each failed request. */
  allowFailedRequests: boolean;
  noConsoleErrors: undefined;
}

/** Tests of the built app with the real API. */
export const test = base.extend<Fixtures, { content: Content }>({
  content: [
    async ({ playwright }, provide) => {
      const request = await playwright.request.newContext();
      const response = await request.get(`${apiUrl}/v1/content?lang=es`);
      expect(response.ok(), 'the API answers').toBe(true);
      await provide((await response.json()) as Content);
      await request.dispose();
    },
    { scope: 'worker' },
  ],
  // The API allows 300 requests a minute per address, far more than one person needs and fewer than these tests make.
  // Behind one trusted proxy each test counts as a person of its own.
  // eslint-disable-next-line no-empty-pattern -- Playwright reads the needed fixtures from this pattern
  extraHTTPHeaders: async ({}, provide, { testId, retry }) => {
    // The first half of the id is only the file.
    const own = testId.split('-').at(-1) ?? testId;
    const part = (start: number) => parseInt(own.slice(start, start + 2), 16) % 254;
    await provide({ 'x-forwarded-for': `10.${part(0)}.${part(2)}.${part(4) + retry}` });
  },
  guide: async ({ page, content }, provide) => {
    await provide(new Guide(page, content));
  },
  allowFailedRequests: [false, { option: true }],
  noConsoleErrors: [
    async ({ page, allowFailedRequests }, provide) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() !== 'error') return;
        if (allowFailedRequests && message.text().startsWith('Failed to load resource')) return;
        errors.push(`${message.text()} (${message.location().url})`);
      });
      await provide(undefined);
      expect(errors, 'errors in the console').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
