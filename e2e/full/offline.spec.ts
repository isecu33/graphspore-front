import type { BrowserContext, Page } from '@playwright/test';
import enCandidates from '../../src/i18n/locales/en/candidates.json' with { type: 'json' };
import enCommon from '../../src/i18n/locales/en/common.json' with { type: 'json' };
import { apiUrl } from '../support/env';
import { expectAccessible, expectFits } from '../support/screen';
import { expect, test } from '../support/test';
import { es } from '../support/texts';

const FIND = 'greenish-cap-under-an-oak';
const SPECIES = 'phal';
const DOWNLOAD_TIMEOUT = 40_000;

test.use({ serviceWorkers: 'allow', allowFailedRequests: true });

const card = (page: Page) => page.getByRole('region', { name: es.offline.title });
const ready = (page: Page) => card(page).getByText(es.offline.ready);

async function download(page: Page): Promise<void> {
  await page.goto('/');
  await card(page).getByRole('button', { name: es.offline.download }).click();
  await expect(ready(page)).toBeVisible({ timeout: DOWNLOAD_TIMEOUT });
}

/** No network on the phone, and no API behind it. Gives the questions that somebody still tried to send. */
async function cutTheNetwork(context: BrowserContext): Promise<string[]> {
  const asked: string[] = [];
  await context.route(`${apiUrl}/**`, (route) => {
    asked.push(route.request().url());
    return route.abort();
  });
  await context.setOffline(true);
  return asked;
}

test('without a connection the downloaded guide starts, reaches the result, changes language and restarts', async ({
  context,
  guide,
  page,
}) => {
  test.setTimeout(150_000);
  await download(page);
  const asked = await cutTheNetwork(context);
  await page.reload();
  await expect(ready(page)).toBeVisible();

  await page.getByRole('button', { name: es.start.begin }).click();
  await expect(guide.title).not.toHaveText(es.common.appName);
  await guide.walk(SPECIES);
  await expect(page.getByText(es.candidates.doNotEat.title)).toBeVisible();
  await expect(guide.candidate(SPECIES)).toBeVisible();
  // The small photos are on the phone. A large one that is not there shows the small one in its place.
  const photo = guide.candidate(SPECIES).getByRole('img').first();
  await photo.scrollIntoViewIfNeeded();
  await expect
    .poll(() => photo.evaluate((image) => (image instanceof HTMLImageElement ? image.naturalWidth : 1)))
    .toBeGreaterThan(0);
  await expect(page.getByText(es.offline.needsConnection).first()).toBeVisible();

  await guide.tab('graph').click();
  await expect(guide.title).toHaveText(es.graph.title);

  await page.getByRole('button', { name: es.common.header.settings }).click();
  await guide.setting(es.settings.language, es.settings.languages.en);
  await page.getByRole('dialog').getByRole('button', { name: enCommon.close }).click();
  await page.getByRole('navigation').getByRole('button', { name: enCommon.nav.candidates }).click();
  await expect(page.getByText(enCandidates.doNotEat.title)).toBeVisible();

  await page.getByRole('banner').getByRole('button', { name: enCommon.restart.button }).click();
  await expect(page).toHaveURL(/\/guide$/);
  await expect(page.getByRole('main').getByRole('button').first()).toBeVisible();
  await expect(page.getByText(enCommon.connection.bannerTitle)).toBeHidden();

  expect(
    asked.filter((url) => /\/v1\/(identify|content|media)/.test(url)),
    'the phone answers by itself',
  ).toEqual([]);
});

test('the download does not disturb an open mushroom, and works from that moment on', async ({
  context,
  guide,
  page,
}) => {
  await guide.practice(FIND);
  await guide.walk(SPECIES, 'base');
  const step = await guide.title.innerText();
  await page.getByRole('button', { name: es.common.header.settings }).click();
  const settings = guide.sheet(es.common.header.settings);
  await card(page).getByRole('button', { name: es.offline.download }).click();
  await expect(ready(page)).toBeVisible({ timeout: DOWNLOAD_TIMEOUT });
  await settings.getByRole('button', { name: es.common.close }).click();
  await expect(guide.title).toHaveText(step);

  await cutTheNetwork(context);
  await guide.walk(SPECIES);
  await expect(guide.candidate(SPECIES)).toBeVisible();
});

test('a cut download goes on, and the guide is ready before its photos', async ({ context, page }) => {
  let photos = 0;
  await context.route(`${apiUrl}/media/photos/**`, (route) => (++photos > 40 ? route.abort() : route.continue()));
  await page.goto('/');
  await card(page).getByRole('button', { name: es.offline.download }).click();
  await expect(card(page).getByRole('alert')).toHaveText(es.offline.problem.connection);
  await expect(ready(page)).toBeVisible();

  await context.unroute(`${apiUrl}/media/photos/**`);
  let again = 0;
  await context.route(`${apiUrl}/media/photos/**`, (route) => {
    again++;
    return route.continue();
  });
  await card(page).getByRole('button', { name: es.offline.resume }).click();
  await expect(card(page).getByRole('alert')).toBeHidden();
  await expect(card(page).getByRole('progressbar')).toBeHidden({ timeout: DOWNLOAD_TIMEOUT });
  await expect(card(page).getByText(/^Falta/)).toBeHidden();
  const saved = await page.evaluate(async () => (await (await caches.open('graphspore-offline-photos')).keys()).length);
  expect(again, 'what was saved is not asked again').toBeLessThan(saved);
});

test('a saved guide that does not work gives way to the network', async ({ guide, page }) => {
  await download(page);
  await page.evaluate(async () => {
    const cache = await caches.open('graphspore-offline-data');
    const engine = (await cache.keys()).find(({ url }) => url.endsWith('/engine.js'));
    if (!engine) throw new Error('No engine saved');
    const broken = "export const createOfflineApi = () => ({ identify() { throw new TypeError('broken') } })";
    await cache.put(engine, new Response(broken, { headers: { 'content-type': 'text/javascript' } }));
  });
  await page.reload();
  await expect(card(page).getByText(es.offline.broken)).toBeVisible();
  await page.getByRole('button', { name: es.start.begin }).click();
  await guide.walk(SPECIES, 'form');
  await expect(page.getByText(es.common.connection.bannerTitle)).toBeHidden();
});

test('a new version is offered, and the saved one goes on until it is there', async ({ context, page }) => {
  await download(page);
  await context.route(`${apiUrl}/v1/offline`, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, json: { ...(await response.json()), version: 'newer' } });
  });
  await page.reload();
  await expect(card(page).getByRole('button', { name: es.offline.update })).toBeVisible();
  await expect(ready(page)).toBeVisible();
  await card(page).getByRole('button', { name: es.offline.update }).click();
  await expect(card(page).getByRole('button', { name: es.offline.update })).toBeHidden();
  await expect(card(page).getByText(es.offline.waiting)).toBeHidden();
  await expect(ready(page)).toBeVisible({ timeout: DOWNLOAD_TIMEOUT });
});

test('it is deleted only after asking', async ({ guide, page }) => {
  await download(page);
  await page.getByRole('button', { name: es.common.header.settings }).click();
  const settings = guide.sheet(es.common.header.settings);
  await settings.getByRole('button', { name: es.offline.remove }).click();
  await settings.getByRole('button', { name: es.offline.removeConfirm }).click();
  await expect(settings.getByRole('button', { name: es.offline.download })).toBeVisible();
  expect(await page.evaluate(async () => (await caches.keys()).filter((name) => name.includes('offline')))).toEqual([]);
});

test('without a download and without a connection it says how to avoid it, with the emergency numbers', async ({
  context,
  guide,
  page,
}, testInfo) => {
  await page.goto('/');
  await expect(card(page)).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await cutTheNetwork(context);
  await page.reload();
  await expect(guide.title).toHaveText(es.common.connection.title);
  await expect(page.getByText(es.offline.nextTime)).toBeVisible();
  await expect(page.getByRole('link', { name: /112/ }).first()).toHaveAttribute('href', 'tel:112');
  await expectFits(page);
  if (testInfo.project.name === 'phone') await expectAccessible(page);
});

test('the card can be read and pressed in every state', async ({ guide, page }, testInfo) => {
  const look = async (name: string) => {
    await expectFits(page);
    await expectAccessible(page);
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await card(page)
        .last()
        .screenshot({ path: testInfo.outputPath(`${name}, ${colorScheme}.png`) });
    }
  };
  await page.goto('/');
  await expect(card(page).getByRole('button', { name: es.offline.download })).toBeVisible();
  await look('to download');
  await page.route(`${apiUrl}/media/photos/**`, () => undefined);
  await card(page).getByRole('button', { name: es.offline.download }).click();
  await expect(card(page).getByText(es.offline.gettingPhotos)).toBeVisible();
  await look('downloading');
  await page.unrouteAll({ behavior: 'ignoreErrors' });
  await card(page).getByRole('button', { name: es.offline.cancel }).click();
  await expect(card(page).getByRole('button', { name: es.offline.getMissing })).toBeVisible();
  await look('cancelled');
  await card(page).getByRole('button', { name: es.offline.getMissing }).click();
  await expect(card(page).getByRole('button')).toHaveCount(0, { timeout: DOWNLOAD_TIMEOUT });
  await look('ready');
  await page.getByRole('button', { name: es.common.header.settings }).click();
  await expect(guide.sheet(es.common.header.settings).getByRole('button', { name: es.offline.remove })).toBeVisible();
  await look('settings');
});
