import type { Page, TestInfo } from '@playwright/test';
import { apiUrl } from '../support/env';
import type { Guide } from '../support/guide';
import { expectAccessible, expectFits } from '../support/screen';
import { expect, test } from '../support/test';
import { es, startOf } from '../support/texts';

const FIND = 'greenish-cap-under-an-oak';
const SPECIES = 'phal';

interface Screen {
  name: string;
  open: (guide: Guide, page: Page) => Promise<void>;
}

/** The main screens and how to reach each of them. */
const SCREENS: Screen[] = [
  {
    name: 'start',
    open: async (_, page) => {
      await page.goto('/');
      await expect(page.getByRole('button', { name: es.start.begin })).toBeVisible();
    },
  },
  { name: 'action', open: (guide) => guide.begin() },
  {
    name: 'question',
    open: async (guide) => {
      await guide.begin();
      await guide.walk(SPECIES, 'form');
    },
  },
  {
    name: 'examples',
    open: async (guide, page) => {
      await guide.begin();
      await guide.walk(SPECIES, 'form');
      await page.getByRole('button', { name: es.compare.open }).click();
      await expect(guide.sheet(es.compare.open).getByRole('img').first()).toBeVisible();
    },
  },
  {
    name: 'examples side by side',
    open: async (guide, page) => {
      await guide.begin();
      await guide.walk(SPECIES, 'form');
      await page.getByRole('button', { name: es.compare.open }).click();
      const panel = guide.sheet(es.compare.open);
      await panel.getByText(es.compare.view.side, { exact: true }).click();
      await expect(panel.getByRole('button', { name: startOf(es.media.enlarge) }).first()).toBeVisible();
    },
  },
  {
    name: 'warnings',
    open: async (guide, page) => {
      await guide.practice(FIND);
      await guide.walk(SPECIES, 'base');
      await guide.option(guide.question('base').choices[0]?.label ?? '').click();
      await expect(
        page
          .getByRole('main')
          .getByRole('link', { name: /\w+\.\w+/ })
          .first(),
      ).toBeVisible();
    },
  },
  {
    name: 'graph',
    open: async (guide, page) => {
      await guide.practice(FIND);
      await guide.tab('graph').click();
      await expect(page.getByText(es.graph.candidates.help)).toBeVisible();
    },
  },
  {
    name: 'other answer',
    open: async (guide, page) => {
      await guide.practice(FIND);
      await guide.tab('graph').click();
      await page
        .getByRole('button', { name: startOf(es.graph.ifItWere) })
        .first()
        .click();
      await expect(page.getByRole('dialog').getByRole('button', { name: es.graph.changeAnswer })).toBeEnabled();
    },
  },
  {
    name: 'result of the field',
    open: async (guide, page) => {
      await guide.practice(FIND);
      await guide.walk(SPECIES);
      await expect(page.getByRole('button', { name: es.candidates.home.button })).toBeVisible();
    },
  },
  {
    name: 'settings',
    open: async (guide, page) => {
      await guide.practice(FIND);
      await page.getByRole('button', { name: es.common.header.settings }).click();
      await expect(guide.sheet(es.common.header.settings)).toBeVisible();
    },
  },
  {
    name: 'emergency',
    open: async (guide, page) => {
      await page.goto('/');
      await page.getByRole('button', { name: es.common.emergency.open }).click();
      await expect(guide.sheet(es.common.emergency.title)).toBeVisible();
    },
  },
];

async function expectGoodScreen(page: Page, { project }: TestInfo): Promise<void> {
  await expectFits(page);
  // The size of the phone changes neither names nor colours, so one phone is enough for these.
  if (project.name === 'phone') await expectAccessible(page);
}

for (const { name, open } of SCREENS) {
  test(`${name}: fits, can be pressed and can be read`, async ({ guide, page }, testInfo) => {
    await open(guide, page);
    await expectGoodScreen(page, testInfo);
  });
}

test.describe('without a connection', () => {
  test.use({ allowFailedRequests: true });
  test('no connection: fits, can be pressed and can be read', async ({ guide, page }, testInfo) => {
    await page.route(`${apiUrl}/**`, (route) => route.abort());
    await page.goto('/');
    await expect(guide.title).toHaveText(es.common.connection.title);
    await expectGoodScreen(page, testInfo);
  });
});
