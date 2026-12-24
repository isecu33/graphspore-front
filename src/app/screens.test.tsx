import { render } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { http, HttpResponse } from 'msw';
import { LANGUAGES, type AppLanguage } from '@/i18n';
import { resources } from '@/i18n/resources';
import { content } from '@/test/fixtures/content';
import { bagWarning, candidates, identification } from '@/test/fixtures/results';
import { screen, userEvent, waitFor } from '@/test/render';
import { server } from '@/test/server';
import { App } from './App';

type Tree = { [key: string]: string | Tree };
const flatten = (tree: Tree, path = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) => {
    const full = path ? `${path}.${key}` : key;
    return typeof value === 'string' ? [[full, value] as [string, string]] : flatten(value, full);
  });
const texts = (language: AppLanguage) =>
  Object.values<Tree>(resources[language]).flatMap((namespace) => flatten(namespace));

const KEYS = new Set(texts('en').map(([key]) => key.replace(/_(one|many|other)$/, '')));
const FROM_API = JSON.stringify(content).toLowerCase();
/** Words of the interface that only another language uses. */
const foreignTo = (language: AppLanguage) => {
  const own = new Set(texts(language).map(([, value]) => value));
  return new Set(
    LANGUAGES.filter((other) => other !== language)
      .flatMap(texts)
      .map(([, value]) => value)
      .filter((value) => !own.has(value) && !value.includes('{{') && !FROM_API.includes(value.toLowerCase())),
  );
};

/** Everything a person can read or hear. */
function wordsOnScreen(): string[] {
  const words: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement?.closest('style, script')) words.push(walker.currentNode.textContent ?? '');
  }
  for (const element of document.querySelectorAll('*'))
    for (const name of ['aria-label', 'alt', 'title', 'placeholder']) words.push(element.getAttribute(name) ?? '');
  return words.map((word) => word.trim()).filter(Boolean);
}

async function check(language: AppLanguage) {
  const words = wordsOnScreen();
  expect(words.filter((word) => word.includes('.') && KEYS.has(word.replace(/^\w+:/, '')))).toEqual([]);
  expect(words.filter((word) => /\{\{|\}\}|undefined|\bNaN\b|\[object/.test(word))).toEqual([]);
  const foreign = foreignTo(language);
  expect(words.filter((word) => foreign.has(word))).toEqual([]);
  const { violations } = await axe(document.body, {
    rules: {
      // jsdom has no layout, so contrast is checked in the browser tests.
      'color-contrast': { enabled: false },
      // These two take the <header> of a dialog for a second banner. Inside its <section> it is none.
      'landmark-no-duplicate-banner': { enabled: false },
      'landmark-unique': { enabled: false },
    },
  });
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0]?.html}`)).toEqual([]);
}

const FIRST_THREE = { form: 'cap', under: 'gills', gill: 'white' };
const open = (language: AppLanguage, path: string, session: object = {}) => {
  localStorage.setItem(
    'graphspore.session',
    JSON.stringify({
      version: 1,
      settings: { language, region: 'europe' },
      doneActions: ['spot', 'dig'],
      cursor: { kind: 'next' },
      ...session,
    }),
  );
  window.history.replaceState(null, '', path);
  render(<App />);
};
const t = (language: AppLanguage) => resources[language];
const press = async (name: string) => {
  await userEvent.click((await screen.findAllByRole('button', { name }))[0]!);
};
const panel = async () => {
  const dialog = await screen.findByRole('dialog');
  await waitFor(() => {
    expect(dialog).toBeVisible();
  });
};

beforeEach(() => {
  // As many kinds of result as one screen can have.
  server.use(
    http.post('*/v1/identify', async ({ request }) => {
      const result = identification((await request.json()) as Parameters<typeof identification>[0]);
      const [deathCap] = candidates;
      return HttpResponse.json({
        ...result,
        possibleCount: 1,
        warnings: [...result.warnings, { ...bagWarning, id: 'other', severity: 'info', title: 'Another warning' }],
        stillPossibleDangers: [{ ...deathCap, inRegion: false }],
      });
    }),
  );
});

it.each(LANGUAGES)('has every text in its language, and names and roles, on the start screen: %s', async (language) => {
  open(language, '/', { cursor: { kind: 'start' }, doneActions: [], previous: { answers: FIRST_THREE } });
  await screen.findByRole('button', { name: t(language).start.begin });
  await press(t(language).start.practice);
  await check(language);
  await press(t(language).common.emergency.open);
  await panel();
  await check(language);
});

it.each(LANGUAGES)('… in an action, a question and the settings: %s', async (language) => {
  open(language, '/guide', { doneActions: [] });
  await screen.findByRole('heading', { name: 'Stop and photograph it first' });
  await check(language);
  await press(t(language).common.header.settings);
  await panel();
  await check(language);
});

it.each(LANGUAGES)('… in a question with a warning, a test and the comparison: %s', async (language) => {
  open(language, '/guide', { answers: { ...FIRST_THREE, base: 'plain' } });
  await userEvent.click(await screen.findByRole('radio', { name: t(language).common.choice.none }));
  await screen.findByText(t(language).guide.preview.danger);
  await check(language);
});

it.each(LANGUAGES)('… in the comparison of examples: %s', async (language) => {
  open(language, '/guide', { answers: { form: 'cap', under: 'gills' } });
  await press(t(language).compare.open);
  await panel();
  await check(language);
  await userEvent.click(screen.getByRole('radio', { name: t(language).compare.view.side }));
  await check(language);
});

it.each(LANGUAGES)('… in the graph and one of its branches: %s', async (language) => {
  open(language, '/graph', { answers: { ...FIRST_THREE, base: 'plain' } });
  await screen.findByRole('group', { name: t(language).graph.candidates.label });
  await check(language);
  const [branch] = await screen.findAllByRole('button', {
    name: new RegExp(`^${t(language).graph.ifItWere.split('{{')[0]}`),
  });
  await userEvent.click(branch!);
  await panel();
  await check(language);
});

it.each(LANGUAGES)('… in the candidates and the card for home: %s', async (language) => {
  open(language, '/candidates', { answers: { ...FIRST_THREE, base: 'sac', 't:camp-phal': 'b' } });
  await screen.findByRole('heading', { name: t(language).candidates.home.title });
  await check(language);
});

it.each(LANGUAGES)('… and when the guide cannot be reached: %s', async (language) => {
  server.use(http.get('*/v1/content', () => new HttpResponse(null, { status: 400 })));
  open(language, '/');
  await screen.findByRole('heading', { name: t(language).common.connection.title });
  await check(language);
});
