import { expect, it, vi } from 'vitest';
import { createCatalog } from '@/api';
import { content } from '@/test/fixtures/content';
import { freshSession, sessionReducer } from './state';
import { clearSavedSession, loadSession, parseSession, pruneSession, saveSession, STORAGE_VERSION } from './storage';

it.each([null, '', '{', '[]', '"text"', '7', '{"version":1,"answers":[],"history":{},"cursor":7,"settings":"x"}'])(
  'starts afresh from damaged data: %s',
  (raw) => {
    expect(parseSession(raw)).toEqual(freshSession());
  },
);

it('keeps the good parts and drops the rest', () => {
  const raw = JSON.stringify({
    version: STORAGE_VERSION,
    answers: { form: 'cap', under: 3 },
    doneActions: ['spot', null],
    history: [{ kind: 'action', id: 'spot' }, { kind: 'other', id: 'x' }, 'x'],
    cursor: { kind: 'answer', id: 'form', returnTo: 'nowhere' },
    settings: { units: 'miles', noKnife: true, media: '3d' },
  });
  expect(parseSession(raw)).toMatchObject({
    answers: { form: 'cap' },
    doneActions: ['spot'],
    history: [{ kind: 'action', id: 'spot' }],
    cursor: { kind: 'answer', id: 'form', returnTo: null },
    settings: { units: 'cm', noKnife: true, media: '3d', region: 'any' },
  });
});

it('keeps only the settings of another version', () => {
  const raw = JSON.stringify({ version: 99, answers: { form: 'cap' }, settings: { units: 'in' } });
  expect(parseSession(raw)).toMatchObject({ answers: {}, settings: { units: 'in' } });
});

it('reads what it saved', () => {
  const state = {
    ...freshSession(),
    answers: { form: 'cap' },
    drafts: { under: 'gills' },
    cursor: { kind: 'next' as const, from: null, after: null },
    atHome: true,
  };
  const { settings, previous: _none, ...mushroom } = state;
  Object.assign(state, { previous: { ...mushroom, region: settings.region, tab: 'candidates' } });
  saveSession(state);
  expect(loadSession()).toEqual(state);
});

it('drops answers, steps and regions that the content does not have', () => {
  const pruned = pruneSession(
    {
      ...freshSession(),
      answers: { form: 'cap', under: 'unknown', gone: 'a', base: 'unsure', gill: 'none', 't:camp-phal': 'none' },
      doneActions: ['spot', 'gone'],
      history: [
        { kind: 'action', id: 'gone' },
        { kind: 'answer', id: 'form' },
      ],
      cursor: { kind: 'answer', id: 'gone', returnTo: null },
      settings: { ...freshSession().settings, region: 'moon' },
    },
    createCatalog(content),
  );
  expect(pruned).toMatchObject({
    answers: { form: 'cap', base: 'unsure', 't:camp-phal': 'none' },
    doneActions: ['spot'],
    history: [{ kind: 'answer', id: 'form' }],
    cursor: { kind: 'next' },
    settings: { region: 'any' },
  });
  expect(Object.keys(pruned.answers)).toHaveLength(3);
});

it('works without storage, for example in a private window', () => {
  const blocked = () => {
    throw new DOMException('blocked', 'SecurityError');
  };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
  expect(loadSession()).toEqual(freshSession());
  expect(() => {
    saveSession(freshSession());
    clearSavedSession();
  }).not.toThrow();
});

it('repairs a damaged previous mushroom instead of failing when it is opened', () => {
  const raw = JSON.stringify({
    version: STORAGE_VERSION,
    settings: { units: 'in' },
    previous: { answers: { form: 'cap', gone: 'x', under: ['gills'] }, history: 'x', tab: 'nowhere', region: 'moon' },
  });
  const restored = sessionReducer(parseSession(raw), { type: 'restored', tab: 'guide' });
  expect(pruneSession(restored, createCatalog(content))).toMatchObject({
    answers: { form: 'cap' },
    history: [],
    cursor: { kind: 'next' },
    settings: { region: 'any', units: 'in' },
    previous: null,
  });
});
