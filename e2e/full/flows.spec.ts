import enCommon from '../../src/i18n/locales/en/common.json' with { type: 'json' };
import enGuide from '../../src/i18n/locales/en/guide.json' with { type: 'json' };
import { apiUrl } from '../support/env';
import { expect, test } from '../support/test';
import { es, fill, startOf } from '../support/texts';

/** A greenish cap under an oak, looked at up to the point of digging it out. */
const FIND = 'greenish-cap-under-an-oak';
const SPECIES = 'phal';

test('the spore print comes later, at home, and keeps the result', async ({ guide, page }) => {
  await guide.practice(FIND);
  expect(await guide.walk(SPECIES), 'the print is not asked in the field').not.toContain('spore');
  await expect(guide.candidate(SPECIES)).toBeVisible();
  await expect(page.getByRole('heading', { name: es.candidates.home.title })).toBeVisible();

  await page.getByRole('button', { name: es.candidates.home.button }).click();
  await expect(page).toHaveURL(/\/guide$/);
  await expect(guide.continueButton).toBeEnabled();
  expect(await guide.walk(SPECIES)).toContain('spore');
  await expect(guide.candidate(SPECIES)).toBeVisible();
  await expect(page.getByRole('heading', { name: es.candidates.home.title })).toBeHidden();
});

test('an answer can be changed from the graph', async ({ guide, page }) => {
  await guide.practice(FIND);
  await guide.tab('graph').click();
  await expect(guide.title).toHaveText(es.graph.title);

  await page
    .getByRole('button', { name: startOf(es.graph.ifItWere) })
    .first()
    .click();
  const sheet = page.getByRole('dialog');
  const title = await sheet.getByRole('heading', { level: 2 }).innerText();
  const chosen = /«(.+)»/.exec(title)?.[1] ?? '';
  expect(chosen).not.toBe('');
  await sheet.getByRole('button', { name: es.graph.changeAnswer }).click();

  await expect(sheet).toBeHidden();
  await expect(guide.title).toHaveText(es.graph.title);
  // The new answer is now part of the path, and no longer a branch of it.
  await expect(page.getByRole('main').getByText(chosen, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(fill(es.graph.ifItWere, { answer: chosen }), { exact: true })).toBeHidden();
});

test('the examples open, enlarge and choose', async ({ guide, page }) => {
  await guide.begin();
  await guide.walk(SPECIES, 'form');
  const [first, second] = guide.question('form').choices.map(({ label }) => label);
  if (!first || !second) throw new Error('The question has nothing to compare');

  await page.getByRole('button', { name: es.compare.open }).click();
  const panel = guide.sheet(es.compare.open);
  const example = panel.getByRole('region', { name: first, exact: true });
  await example
    .getByRole('button', { name: startOf(es.media.enlarge) })
    .first()
    .click();
  const viewer = page.getByRole('dialog', { name: startOf(es.media.position) });
  const photo = viewer.locator('img');
  await expect(photo).toBeVisible();
  const width = async () => (await photo.boundingBox())?.width ?? 0;
  const before = await width();
  await viewer.getByRole('button', { name: es.media.zoomIn }).click();
  await expect.poll(width).toBeGreaterThan(before);
  await viewer.getByRole('button', { name: es.common.close }).click();
  await expect(viewer).toBeHidden();

  await panel.getByText(es.compare.view.side, { exact: true }).click();
  await panel.getByRole('button', { name: fill(es.compare.chooseNamed, { choice: second }) }).click();
  await expect(panel).toBeHidden();
  await expect(guide.option(second)).toBeChecked();
});

test('starting again takes one tap and can be undone', async ({ guide, page }) => {
  await guide.practice(FIND);
  const open = await guide.title.innerText();
  await page.getByRole('banner').getByRole('button', { name: es.common.restart.button }).click();
  const [first] = guide.content.actions;
  await expect(guide.title).toHaveText(first?.title ?? '');
  await expect(page.getByText(es.common.restart.doneTitle)).toBeVisible();
  await expect(page.getByRole('banner').getByRole('button', { name: es.common.restart.button })).toBeHidden();

  await page.getByRole('button', { name: es.common.restart.undo }).click();
  await expect(guide.title).toHaveText(open);
  await guide.tab('candidates').click();
  await expect(guide.candidate(SPECIES)).toBeVisible();
});

test('a reload keeps the answers, the open step and the language', async ({ guide, page }) => {
  await guide.practice(FIND);
  await guide.walk(SPECIES, 'base');
  const base = guide.question('base');
  await guide.option(base.choices[0]?.label ?? '').click();
  await page.reload();
  await expect(guide.title).toHaveText(base.title);
  await expect(guide.option(base.choices[0]?.label ?? '')).toBeChecked();

  await page.getByRole('button', { name: es.common.header.settings }).click();
  await guide.setting(es.settings.language, es.settings.languages.en);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(guide.title).not.toHaveText(base.title);
  await page.reload();
  await expect(page.getByRole('navigation').getByRole('button', { name: enCommon.nav.candidates })).toBeVisible();
  await expect(
    page.getByRole('radiogroup', { name: enGuide.question }).getByRole('radio', { checked: true }),
  ).toBeVisible();
});

test('the emergency numbers follow the region', async ({ guide, page }) => {
  await page.goto('/');
  for (const region of ['europe', 'north_america']) {
    const name = guide.content.regions.find(({ id }) => id === region)?.name ?? '';
    await guide.setting(es.start.region, name);
    await page.getByRole('button', { name: es.common.emergency.open }).click();
    const sheet = guide.sheet(es.common.emergency.title);
    const numbers = guide.content.emergency.filter((contact) => contact.region === region);
    expect(numbers.length).toBeGreaterThan(0);
    await expect(sheet.getByRole('link', { name: startOf(es.common.emergency.call) })).toHaveText(
      numbers.map(({ phone }) => fill(es.common.emergency.call, { phone })),
    );
    await expect(sheet.getByRole('link', { name: startOf(es.common.emergency.call) }).first()).toHaveAttribute(
      'href',
      `tel:${numbers[0]?.phone.replace(/[^\d+]/g, '')}`,
    );
    await sheet.getByRole('button', { name: es.common.close }).click();
    await expect(sheet).toBeHidden();
  }
});

test.describe('without a connection', () => {
  test.use({ allowFailedRequests: true });
  const everything = `${apiUrl}/**`;

  test('an answer waits until the API is back', async ({ guide, page }) => {
    await guide.practice(FIND);
    await guide.walk(SPECIES, 'base');
    const title = await guide.title.innerText();
    const option = guide.option(guide.question('base').choices[0]?.label ?? '');
    await page.route(everything, (route) => route.abort());
    await option.click();
    await expect(page.getByText(es.guide.preview.error)).toBeVisible();
    await expect(option).toBeChecked();
    await expect(guide.continueButton, 'no step without its warnings').toBeDisabled();

    await page.unroute(everything);
    await page.getByRole('button', { name: es.common.retry }).first().click();
    await expect(page.getByText(es.guide.preview.error)).toBeHidden();
    await guide.goOn();
    await expect(guide.title).not.toHaveText(title);
  });

  test('the app opens when the API is back', async ({ guide, page }) => {
    await page.route(everything, (route) => route.abort());
    await page.goto('/');
    await expect(guide.title).toHaveText(es.common.connection.title);
    await expect(page.getByText(es.common.connection.noDecision)).toBeVisible();
    await page.unroute(everything);
    await page.getByRole('button', { name: es.common.retry }).click();
    await expect(page.getByRole('button', { name: es.start.begin })).toBeVisible();
  });
});
