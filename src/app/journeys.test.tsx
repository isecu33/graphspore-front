import { render } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { SessionInput } from '@/api';
import { identification, preview } from '@/test/fixtures/results';
import { act, screen, userEvent, waitFor, within } from '@/test/render';
import { server } from '@/test/server';
import { App } from './App';

/** The whole app against the fake API: what a person does in the forest, with a bad network and quick fingers. */
const FIRST_THREE = { form: 'cap', under: 'gills', gill: 'white' };
const FIELD_DONE = { ...FIRST_THREE, base: 'sac', 't:camp-phal': 'b' };
const DONE = ['spot', 'dig'];

const open = (session: Record<string, unknown> = {}, path = '/') => {
  const answers = (session.answers ?? {}) as Record<string, string>;
  localStorage.setItem(
    'graphspore.session',
    JSON.stringify({
      version: 1,
      settings: { language: 'en' },
      doneActions: DONE,
      history: [
        ...DONE.map((id) => ({ kind: 'action', id })),
        ...Object.keys(answers).map((id) => ({ kind: 'answer', id })),
      ],
      cursor: { kind: 'next' },
      ...session,
    }),
  );
  window.history.replaceState(null, '', path);
  return render(<App />);
};
const saved = () =>
  JSON.parse(localStorage.getItem('graphspore.session') ?? '{}') as {
    answers: Record<string, string>;
    drafts: Record<string, string>;
    settings: Record<string, unknown>;
  };
const h1 = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });
const button = (name: string | RegExp) => screen.findByRole('button', { name });
const press = async (name: string | RegExp) => {
  const target = await button(name);
  await waitFor(() => {
    expect(target).toBeEnabled();
  });
  await userEvent.click(target);
};
const choose = async (name: string) => {
  await userEvent.click(await screen.findByRole('radio', { name }));
};
/** jsdom keeps the list of a select hidden, so its options are found by their words. */
const select = async (label: string, option: string) => {
  await userEvent.click(await screen.findByRole('combobox', { name: label }));
  await userEvent.click(await screen.findByText(option, { selector: '[role="option"] *' }));
};
const identifyWith = (answer: (input: SessionInput) => Promise<Response> | Response) => {
  server.use(
    http.post<never, SessionInput>('*/v1/identify', async ({ request }) => answer(await request.json()) as never),
  );
};

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => undefined);
});
afterEach(() => {
  vi.useRealTimers();
});

it('saves an answer once when Continue gets two quick taps, and does not answer the next step', async () => {
  open({ answers: { form: 'cap', under: 'gills' } });
  await h1(/colour are the gills/);
  await choose('White or cream');
  const go = await button('Continue');
  await waitFor(() => {
    expect(go).toBeEnabled();
  });
  await userEvent.dblClick(go);
  await h1(/^Dig it up/);
  expect(saved().answers).toEqual(FIRST_THREE);
  expect(await button('Continue')).toBeDisabled();
});

it('keeps the mushroom when Restart gets two quick taps', async () => {
  open({ answers: FIRST_THREE }, '/graph');
  await userEvent.dblClick(await button('Restart'));
  await h1('Stop and photograph it first');
  await press('Undo');
  await waitFor(() => {
    expect(saved().answers).toEqual(FIRST_THREE);
  });
  expect(window.location.pathname).toBe('/graph');
});

it('is where the person left it after the page is loaded again, also with a choice that was not saved', async () => {
  const view = open({ answers: FIRST_THREE });
  await choose('No bag');
  view.unmount();
  render(<App />);
  await h1(/^Dig it up/);
  expect(await screen.findByRole('radio', { name: 'No bag' })).toBeChecked();
  expect(saved().answers).toEqual(FIRST_THREE);
});

it('ignores a late reply about answers that are not the current ones', async () => {
  let releaseOld: () => void = () => undefined;
  identifyWith(async (input) => {
    // The first set of answers is answered last.
    if (input.answers.gill === 'white')
      await new Promise<void>((resolve) => {
        releaseOld = resolve;
      });
    const result = identification(input);
    return HttpResponse.json(input.answers.gill === 'white' ? { ...result, candidates: [] } : result);
  });
  open({ answers: { form: 'cap', under: 'gills' } });
  await choose('White or cream');
  await press('Continue');
  // They change their mind before the first reply is there.
  await userEvent.click(await button('Previous step'));
  await h1(/What is under the cap/);
  await userEvent.click(await button('Candidates'));
  act(() => {
    releaseOld();
  });
  expect(await h1('No good match in this app')).toBeInTheDocument();
});

it('stays usable while a language is loading or cannot be loaded, with the emergency numbers in reach', async () => {
  open({ answers: FIRST_THREE });
  await h1(/^Dig it up/);
  server.use(http.get('*/v1/content', () => new HttpResponse(null, { status: 400 })));
  await press('Settings');
  await select('Language', 'Español');
  await waitFor(() => {
    expect(document.documentElement).toHaveAttribute('lang', 'es');
  });
  // Time for the refused request to arrive.
  await act(() => delay(100));
  const settings = within(screen.getByRole('dialog', { name: 'Ajustes' }));
  await userEvent.click(settings.getByRole('button', { name: /ya .*comido/i }));
  expect(await screen.findByRole('link', { name: /112/ })).toBeInTheDocument();
  expect(saved().answers).toEqual(FIRST_THREE);
});

it('says so while the guide is in the old language, and tries again', async () => {
  open({ answers: FIRST_THREE, settings: { language: 'es' } });
  await h1(/^Dig it up/);
  server.use(http.get('*/v1/content', () => new HttpResponse(null, { status: 400 })));
  await press('Ajustes');
  await select('Idioma', 'English');
  await userEvent.click(await button('Close'));
  expect(await screen.findByRole('alert')).toHaveTextContent('No connection to the guide');
  server.resetHandlers();
  await press('Try again');
  await waitFor(() => {
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

it('changes language and region in the middle without losing the step or the choice', async () => {
  const bodies: { lang: string | null; region: string }[] = [];
  server.use(
    http.post<never, SessionInput>('*/v1/identify', async ({ request }) => {
      const input = await request.json();
      bodies.push({ lang: new URL(request.url).searchParams.get('lang'), region: input.settings.region ?? '' });
      return HttpResponse.json(identification(input));
    }),
  );
  open({ answers: FIRST_THREE });
  await choose('No bag');
  await press('Settings');
  await select('Region', 'North America');
  await select('Language', 'Español');
  await waitFor(() => {
    expect(bodies.at(-1)).toEqual({ lang: 'es', region: 'north_america' });
  });
  await userEvent.click(await button('Cerrar'));
  expect(await screen.findByRole('radio', { name: 'No bag' })).toBeChecked();
  await press('Continuar');
  await h1('What is inside a young, closed one?');
  expect(saved().answers.base).toBe('plain');
});

it.each([
  ['offline', () => HttpResponse.error(), 'needs the internet'],
  ['with too many requests', () => new HttpResponse(null, { status: 429 }), 'not answering right now'],
  ['with a broken server', () => new HttpResponse(null, { status: 500 }), 'not answering right now'],
])('keeps the answer and tells what to do %s', { timeout: 10_000 }, async (_case, reply, words) => {
  open({ answers: FIRST_THREE });
  await choose('No bag');
  await waitFor(async () => {
    expect(await button('Continue')).toBeEnabled();
  });
  identifyWith(reply);
  await press('Continue');
  expect(await screen.findByRole('alert', undefined, { timeout: 4000 })).toHaveTextContent(words);
  expect(saved().answers.base).toBe('plain');
  await userEvent.click(await button('Candidates'));
  // Old candidates would pass for the result of the new answers.
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Copy a summary/ })).not.toBeInTheDocument();
  server.resetHandlers();
  await press('Try again');
  expect((await screen.findAllByRole('article')).length).toBeGreaterThan(0);
});

it('does not let anyone go on while the warnings of a slow reply are still to come', async () => {
  let release: () => void = () => undefined;
  server.use(
    http.post<never, { stepId: string; choice: string }>('*/v1/identify/preview', async ({ request }) => {
      const { stepId, choice } = await request.json();
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return HttpResponse.json(preview(stepId, choice));
    }),
  );
  open({ answers: FIRST_THREE });
  await choose('A bag or cup');
  expect(await screen.findByText('Checking for warnings')).toHaveAttribute('role', 'status');
  const go = document.querySelector('button[data-loading]');
  expect(go).toBeDisabled();
  release();
  expect(await screen.findByText('A bag at the foot is a stop sign')).toBeInTheDocument();
});

it('does not fill the history of the browser with the same page', async () => {
  open({ answers: FIRST_THREE });
  await h1(/^Dig it up/);
  const before = window.history.length;
  await userEvent.click(await button('Previous step'));
  await h1(/colour are the gills/);
  await press('Continue');
  await h1(/^Dig it up/);
  expect(window.history.length).toBe(before);
});

it('tells about dropped answers again when it happens to another mushroom', async () => {
  open({ answers: { ...FIRST_THREE, form: 'pits' } }, '/graph');
  await press('Close this notice');
  await press('Restart');
  await press('Continue');
  await choose('A cap on a stem');
  await press('Continue');
  await choose('Gills');
  await press('Continue');
  await press('Continue');
  await choose('Pink');
  await press('Continue');
  await h1(/^Dig it up/);
  await userEvent.click(await button(/^Open the decision graph/));
  await userEvent.click(await button(/^Overall shape/));
  await choose('Honeycomb head');
  await press('Save and go back');
  expect(await screen.findByText('Some answers no longer count')).toBeInTheDocument();
});

it.each([
  ['Settings', '/guide'],
  ['Compare examples', '/guide'],
  ['Someone has already eaten it', '/candidates'],
  [/^If it were: Pink/, '/graph'],
])('gives the focus back to what opened the panel: %s', async (name, path) => {
  open({ answers: { form: 'cap', under: 'gills', ...(path === '/guide' ? {} : { gill: 'white' }) } }, path);
  const opener = await button(name);
  await userEvent.click(opener);
  const panel = await screen.findByRole('dialog');
  expect(panel).toHaveAccessibleName();
  await waitFor(() => {
    expect(panel.contains(document.activeElement)).toBe(true);
  });
  await userEvent.keyboard('{Escape}');
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  await waitFor(() => {
    expect(opener).toHaveFocus();
  });
});

it('opens a step from a panel with the focus on its title', async () => {
  open({ answers: FIRST_THREE }, '/graph');
  await userEvent.click(await button(/^If it were: Pink/));
  await press('Look at this step again');
  const title = await h1(/colour are the gills/);
  await waitFor(() => {
    expect(title).toHaveFocus();
  });
});

it('moves the focus to the title of each new step', async () => {
  open({ answers: { form: 'cap', under: 'gills' } });
  await choose('White or cream');
  await press('Continue');
  const title = await h1(/^Dig it up/);
  await waitFor(() => {
    expect(title).toHaveFocus();
  });
});

it(
  'walks from the start to a full result, home for the print, and never calls it safe',
  { timeout: 15_000 },
  async () => {
    localStorage.setItem('graphspore.session', JSON.stringify({ version: 1, settings: { language: 'en' } }));
    window.history.replaceState(null, '', '/');
    render(<App />);
    await press('I have a mushroom in front of me');
    await h1('Stop and photograph it first');
    await press('Continue');
    await choose('A cap on a stem');
    await press('Continue');
    await choose('Gills');
    await press('Continue');
    await h1('Lift it out with its whole base');
    await press('Continue');
    await choose('White or cream');
    await press('Continue');
    await choose('A bag or cup');
    await press('Continue');
    await choose('White gills inside a white skin');
    await press('Continue');
    await h1(/candidates to take to an expert/);
    expect(window.location.pathname).toBe('/candidates');
    expect(saved().answers).toEqual(FIELD_DONE);
    await press('I am home now');
    await h1('What colour is the spore print?');
    await choose('White or cream');
    await press('Continue');
    await h1(/candidates to take to an expert/);
    expect(screen.queryByText('Confirm at home with a spore print')).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/\bsafe\b|\bedible\b/i);
  },
);

it('starts with damaged or old saved data', async () => {
  for (const raw of [
    '{',
    '{"version":0,"answers":{"form":"cap"}}',
    '{"version":1,"answers":{"gone":"x"},"cursor":{"kind":"answer","id":"gone"},"previous":7}',
  ]) {
    localStorage.setItem('graphspore.session', raw);
    window.history.replaceState(null, '', '/candidates');
    const view = render(<App />);
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByText('Something went wrong in the app')).not.toBeInTheDocument();
    view.unmount();
  }
});
