import { delay, http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { renderApp } from '@/test/app';
import { act, waitFor } from '@/test/render';
import { server } from '@/test/server';
import { STORAGE_KEY } from './storage';
import { useLabels, type Labels } from './index';

const settled = (app: ReturnType<typeof renderApp>) =>
  waitFor(() => {
    expect(app.session().isUpdating).toBe(false);
  });
const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;

it('walks from the start to the next steps', async () => {
  const app = renderApp(null);
  expect(app.session().currentStep).toEqual({ kind: 'start' });
  act(() => {
    app.session().begin();
  });
  await settled(app);
  expect(app.path()).toBe('/guide');
  expect(app.session().currentStep).toEqual({ kind: 'action', id: 'spot', stage: 'spot' });
  act(() => {
    app.session().completeAction('spot');
  });
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ kind: 'question', id: 'form' });
  });
  act(() => {
    app.session().answer('form', 'cap');
  });
  // The step stays on screen until the API says what comes next.
  expect(app.session().currentStep).toMatchObject({ id: 'form' });
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'under' });
  });
  expect(app.session().path).toEqual([
    { kind: 'action', id: 'spot' },
    { kind: 'answer', id: 'form' },
  ]);
  expect(saved()).toMatchObject({ version: 1, answers: { form: 'cap' }, doneActions: ['spot'] });
});

it('goes back step by step to the start, and keeps the answers', async () => {
  const app = renderApp(null, { doneActions: ['spot'], answers: { form: 'cap' }, path: '/guide' });
  await settled(app);
  for (const expected of [{ id: 'form' }, { id: 'spot', kind: 'action' }, { kind: 'start' }]) {
    act(() => {
      app.session().back();
    });
    expect(app.session().currentStep).toMatchObject(expected);
  }
  expect(app.path()).toBe('/');
  expect(app.session().answers).toEqual({ form: 'cap' });
});

it('returns to the screen that opened a step', async () => {
  const app = renderApp(null, { doneActions: ['spot'], answers: { form: 'cap', under: 'gills' }, path: '/graph' });
  await settled(app);
  act(() => {
    app.session().goTo('under', { returnTo: 'graph' });
  });
  expect(app.path()).toBe('/guide');
  expect(app.session()).toMatchObject({ returnTo: 'graph', currentStep: { id: 'under' } });
  act(() => {
    app.session().answer('under', 'pores');
  });
  expect(app.path()).toBe('/graph');
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'dig' });
  });
  expect(app.session()).toMatchObject({ returnTo: null, answers: { under: 'pores' } });
});

it('forgets where to return when the person opens another main screen', async () => {
  const app = renderApp(null, { answers: { form: 'cap' }, path: '/graph' });
  act(() => {
    app.session().goTo('form', { returnTo: 'graph' });
  });
  act(() => {
    app.session().openTab('candidates');
  });
  expect(app.path()).toBe('/candidates');
  expect(app.session().returnTo).toBeNull();
  await settled(app);
});

it('leaves out of the path what the API dropped', async () => {
  const { identification } = await import('@/test/fixtures/results');
  server.use(
    http.post('*/v1/identify', () =>
      HttpResponse.json(identification({ answers: { form: 'pits' }, doneActions: [], settings: {} })),
    ),
  );
  const app = renderApp(null, { answers: { form: 'pits', gill: 'white' }, path: '/guide' });
  await settled(app);
  expect(app.session().path).toEqual([{ kind: 'answer', id: 'form' }]);
});

it('starts a practice find where its answers end', async () => {
  const { content } = await import('@/test/fixtures/content');
  const app = renderApp(null);
  act(() => {
    app.session().startPractice(content.practice[0]!);
  });
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'base' });
  });
  expect(app.session().settings.region).toBe('europe');
  expect(app.session().path.map(({ id }) => id)).toEqual(['spot', 'form', 'under', 'dig', 'gill']);
});

it('restarts at the first step, keeps the settings and forgets that the person was home', async () => {
  const app = renderApp(null, { answers: { form: 'cap' }, settings: { units: 'in' }, path: '/graph' });
  await settled(app);
  act(() => {
    app.session().setAtHome(true);
  });
  act(() => {
    app.session().restart();
  });
  expect(app.path()).toBe('/guide');
  await waitFor(() => {
    expect(app.session().currentStep).toEqual({ kind: 'action', id: 'spot', stage: 'spot' });
  });
  expect(app.session()).toMatchObject({
    answers: {},
    path: [],
    settings: { units: 'in' },
    atHome: false,
    hasProgress: false,
    hasPrevious: true,
  });
});

it('gives the previous mushroom back as it was, on the screen where it was left', async () => {
  const app = renderApp(null, { answers: { form: 'cap', under: 'gills' }, doneActions: ['spot'], path: '/graph' });
  await settled(app);
  act(() => {
    app.session().setAtHome(true);
  });
  act(() => {
    app.session().restart();
  });
  expect(saved()).toMatchObject({ answers: {}, previous: { answers: { form: 'cap', under: 'gills' }, tab: 'graph' } });
  act(() => {
    app.session().restorePrevious();
  });
  expect(app.path()).toBe('/graph');
  expect(app.session()).toMatchObject({
    answers: { form: 'cap', under: 'gills' },
    doneActions: ['spot'],
    atHome: true,
    hasPrevious: false,
    undoOffer: null,
  });
  await settled(app);
});

it('loses neither mushroom when the person changes between them', async () => {
  const app = renderApp(null, { answers: { form: 'cap' }, settings: { region: 'north_america' }, path: '/guide' });
  await settled(app);
  const { content } = await import('@/test/fixtures/content');
  act(() => {
    app.session().startPractice(content.practice[0]!);
  });
  expect(app.session().settings.region).toBe('europe');
  act(() => {
    app.session().restorePrevious();
  });
  expect(app.session()).toMatchObject({ answers: { form: 'cap' }, settings: { region: 'north_america' } });
  act(() => {
    app.session().restorePrevious();
  });
  expect(app.session().answers).toMatchObject({ gill: 'white' });
  await settled(app);
});

it('goes on with the print only once the person is home', async () => {
  const answers = { form: 'cap', under: 'gills', gill: 'white', base: 'sac', 't:camp-phal': 'b' };
  const app = renderApp(null, { answers, doneActions: ['spot', 'dig'], path: '/candidates' });
  await settled(app);
  expect(app.session()).toMatchObject({ isFinished: true, atHome: false });
  act(() => {
    app.session().continueAtHome();
  });
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'spore', stage: 'print' });
  });
  expect(app.path()).toBe('/guide');
});

it('asks again when a setting changes the way', async () => {
  const bodies: unknown[] = [];
  server.events.on('request:start', ({ request }) => {
    if (request.url.includes('identify'))
      void request
        .clone()
        .json()
        .then((body) => bodies.push(body));
  });
  const app = renderApp(null, { at: 'next', path: '/guide' });
  await settled(app);
  act(() => {
    app.session().updateSettings({ noKnife: true });
  });
  await settled(app);
  expect(bodies.at(-1)).toMatchObject({ settings: { noKnife: true, region: 'any' } });
  server.events.removeAllListeners();
});

it('has no results after an error, says which kind it was and recovers', async () => {
  server.use(http.post('*/v1/identify', () => HttpResponse.error()));
  const app = renderApp(null, { answers: { form: 'cap' }, path: '/guide' });
  await waitFor(() => {
    expect(app.session().error).toMatchObject({ kind: 'offline' });
  });
  expect(app.session()).toMatchObject({ identification: undefined, currentStep: null, isUpdating: false });
  server.resetHandlers();
  act(() => {
    app.session().retry();
  });
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'spot' });
  });
  expect(app.session().error).toBeNull();
});

it('marks the old results while new answers are checked', async () => {
  const app = renderApp(null, { answers: { form: 'cap' }, path: '/guide' });
  await settled(app);
  server.use(
    http.post('*/v1/identify', async () => {
      await delay('infinite');
    }),
  );
  act(() => {
    app.session().answer('under', 'gills');
  });
  await waitFor(() => {
    expect(app.session().isUpdating).toBe(true);
  });
  expect(app.session().identification?.answeredCount).toBe(1);
});

it('names things the way the settings ask', async () => {
  let labels: Labels | undefined;
  function Reader() {
    labels = useLabels();
    return null;
  }
  const app = renderApp(<Reader />, { settings: { language: 'es', units: 'in' } });
  await settled(app);
  expect(labels?.species('phal')).toBe('Death cap');
  expect(labels?.speciesOther('phal')).toBe('Amanita phalloides');
  expect(labels?.stepName('t:camp-phal')).toBe('Slice a young one lengthwise');
  expect(labels?.stepName('base')).toBe('Stem base');
  expect(labels?.choice('base', 'sac')).toBe('A bag or cup');
  expect(labels?.choice('t:camp-phal', 'none')).toBe('Ninguna encaja');
  // In a question it is an answer with its own words.
  expect(labels?.choice('spore', 'none')).toBe('Nothing fell');
  expect(labels?.danger('deadly')).toBe('Mortal');
  expect(labels?.mixupDanger('critical')).toBe('Puede matar');
  expect(labels?.text('Under 5 cm')).toBe('Under 2 in');
  act(() => {
    app.session().updateSettings({ latinFirst: true });
  });
  expect(labels?.species('phal')).toBe('Amanita phalloides');
});

it('does not walk through a step whose answer now follows from another one', async () => {
  const { identification } = await import('@/test/fixtures/results');
  server.use(
    http.post('*/v1/identify', () => {
      const result = identification({ answers: { form: 'pits' }, doneActions: [], settings: {} });
      return HttpResponse.json({ ...result, answers: { form: 'pits', under: 'pits' }, droppedAnswers: ['under'] });
    }),
  );
  const app = renderApp(null, { answers: { form: 'pits', under: 'gills' }, path: '/guide' });
  await settled(app);
  expect(app.session().path).toEqual([{ kind: 'answer', id: 'form' }]);
  expect(app.session().droppedAnswers).toEqual(['under']);
});

it('keeps the open step when a setting changes, also after coming from the end', async () => {
  const app = renderApp(null, { answers: { form: 'cap' }, doneActions: ['spot'], path: '/candidates' });
  await settled(app);
  act(() => {
    app.session().goTo('t:camp-phal', { returnTo: 'candidates' });
  });
  act(() => {
    app.session().updateSettings({ language: 'en', units: 'in' });
  });
  await settled(app);
  expect(app.session()).toMatchObject({ returnTo: 'candidates', currentStep: { id: 't:camp-phal' } });
});
