import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import type { Graph, Identification, SessionInput } from '@/api';
import { renderApp } from '@/test/app';
import { graph, identification } from '@/test/fixtures/results';
import { server } from '@/test/server';
import { GraphScreen } from './GraphScreen';

const ANSWERS = { form: 'cap', under: 'gills', gill: 'white', base: 'plain' };
const EVERYTHING = { ...ANSWERS, 't:camp-phal': 'a' };
const DONE = ['spot', 'dig'];

const changeGraph = (change: (graph: Graph) => Graph) => {
  server.use(
    http.post<never, SessionInput>('*/v1/identify/graph', async ({ request }) =>
      HttpResponse.json(change(graph(await request.json()))),
    ),
  );
};
const changeResult = (changes: Partial<Identification>) => {
  server.use(
    http.post<never, SessionInput>('*/v1/identify', async ({ request }) =>
      HttpResponse.json({ ...identification(await request.json()), ...changes }),
    ),
  );
};
const allNamed = (name: string) => screen.getAllByText(name, { selector: 'li *' });

it('lists every stage once, also when an old step is open', async () => {
  renderApp(<GraphScreen />, { answers: EVERYTHING, doneActions: DONE, at: 'form', path: '/graph' });
  await screen.findByText('Lift it out whole');
  expect(allNamed('Lift it out whole')).toHaveLength(1);
  // Nothing is left to ask, so nothing is shown as still to come.
  await waitFor(() => {
    expect(screen.queryByText('Take it home')).not.toBeInTheDocument();
  });
  expect(screen.queryByRole('button', { name: 'Continue with the guide' })).not.toBeInTheDocument();
});

it('shows the stages still to come while the guide goes on', async () => {
  renderApp(<GraphScreen />, { answers: { form: 'cap' }, doneActions: ['spot'], path: '/graph' });
  expect(await screen.findByText('Take it home')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Continue with the guide' })).toBeInTheDocument();
});

it('opens a step to look at it again and comes back to the graph', async () => {
  const app = renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  await userEvent.click(await screen.findByRole('button', { name: /^Gill colour\s*White or cream/ }));
  expect(app.path()).toBe('/guide');
  expect(app.session().currentStep).toMatchObject({ kind: 'question', id: 'gill' });
  expect(app.session().returnTo).toBe('graph');
});

it('names the danger a mistake would hide and opens that step', async () => {
  const app = renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  await userEvent.click(
    await screen.findByRole('button', { name: /Underside\s*A mistake here would hide: Death cap \(deadly\)/ }),
  );
  expect(app.session().currentStep).toMatchObject({ id: 'under' });
});

it('marks the answers that do not fit the chosen candidate', async () => {
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  const fan = await screen.findByRole('group', { name: 'Candidates' });
  expect(within(fan).getByRole('button', { name: /Death cap/ })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByText('Does not fit Field mushroom')).not.toBeInTheDocument();
  await userEvent.click(within(fan).getByRole('button', { name: /Field mushroom/ }));
  expect(screen.getByRole('button', { name: /Gill colour.*Does not fit Field mushroom/ })).toBeInTheDocument();
});

it('says when a new danger is not recorded in the region, and names a deadly one of the region first', async () => {
  changeGraph((original) => ({
    ...original,
    nodes: original.nodes.slice(0, 1).map((node) => ({
      ...node,
      deviations: [
        {
          choice: 'pits',
          leadSpeciesId: 'phal',
          changesLead: true,
          newDangers: [{ speciesId: 'phal', inRegion: false }],
          weight: 4,
        },
        { choice: 'ball', leadSpeciesId: 'camp', changesLead: false, newDangers: [], weight: 0 },
      ],
    })),
  }));
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  expect(await screen.findByText('would bring in Death cap (deadly), not recorded in your region')).toBeInTheDocument();
  // An answer that changes nothing is no branch.
  expect(screen.queryByText(/If it were: A closed ball/)).not.toBeInTheDocument();
});

it('folds the less serious branches', async () => {
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  const more = await screen.findAllByRole('button', { name: 'Show 1 more branch' });
  expect(screen.queryByText('If it were: A long root')).not.toBeInTheDocument();
  await userEvent.click(more.at(-1)!);
  expect(screen.getByText('If it were: A long root')).toBeInTheDocument();
});

it('tells what stops applying before an answer is changed, and then changes it', async () => {
  const app = renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  await userEvent.click(await screen.findByRole('button', { name: /^If it were: Honeycomb head/ }));
  const sheet = await screen.findByRole('dialog', { name: 'What if it were “Honeycomb head”?' });
  const notice = await within(sheet).findByText('If you change this answer, these others no longer apply');
  expect(
    within(notice.closest('[role="alert"]')!)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['Underside', 'Gill colour', 'Stem base']);
  expect(app.session().answers.form).toBe('cap');
  await userEvent.click(within(sheet).getByRole('button', { name: 'Change my answer to this' }));
  expect(app.session().answers.form).toBe('pits');
  expect(app.path()).toBe('/graph');
});

it('says that no candidate is left and does not explain branches that are not there', async () => {
  changeResult({ candidates: [], answeredCount: 6 });
  changeGraph((original) => ({
    ...original,
    candidates: [],
    nodes: original.nodes.map((node) => ({ ...node, deviations: [] })),
  }));
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  expect(await screen.findByText('No candidate is left')).toBeInTheDocument();
  expect(screen.getByText(/does not make it harmless/)).toBeInTheDocument();
  expect(screen.queryByText(/Dashed branches/)).not.toBeInTheDocument();
});

it('offers to try again when the graph could not be loaded', async () => {
  server.use(http.post('*/v1/identify/graph', () => new HttpResponse(null, { status: 400 })));
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  expect(await screen.findByText(/This data could not be loaded/)).toBeInTheDocument();
  server.resetHandlers();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Gill colour')).toBeInTheDocument();
});

it('names the volva beside the answer that settles it', async () => {
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  expect(await screen.findByRole('button', { name: /^Stem base\s*Volva\s*No bag/ })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Gill colour\s*Volva/ })).not.toBeInTheDocument();
});

it('compares the examples before an answer is changed, and shows the new choice in its step', async () => {
  const app = renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  await userEvent.click(await screen.findByRole('button', { name: /^If it were: Pink/ }));
  await userEvent.click(await screen.findByRole('button', { name: 'Compare examples' }));
  const panel = await screen.findByRole('dialog', { name: 'Compare examples' });
  expect(within(panel).getByRole('checkbox', { name: 'White or cream' })).toBeChecked();
  expect(within(panel).getByRole('checkbox', { name: 'Pink' })).toBeChecked();
  await userEvent.click(within(panel).getByRole('button', { name: 'Choose this: Pink' }));
  expect(app.path()).toBe('/guide');
  expect(app.session()).toMatchObject({
    answers: { gill: 'white' },
    drafts: { gill: 'pink' },
    currentStep: { id: 'gill' },
    returnTo: 'graph',
  });
});

it('shows the warnings of another answer before it can be taken', async () => {
  const app = renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  await userEvent.click(await screen.findByRole('button', { name: /If it were: A bag or cup/ }));
  const sheet = within(await screen.findByRole('dialog'));
  const change = await sheet.findByRole('button', { name: 'Change my answer to this' });
  await waitFor(() => {
    expect(change).toBeEnabled();
  });
  expect(sheet.getByText('A bag at the foot is a stop sign')).toBeInTheDocument();
  expect(app.session().answers.base).toBe('plain');
});

it('does not let an answer be changed when what it changes is not known', async () => {
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  const branch = await screen.findByRole('button', { name: /If it were: A bag or cup/ });
  server.use(http.post('*/v1/identify', () => new HttpResponse(null, { status: 400 })));
  await userEvent.click(branch);
  expect(await screen.findByText('What would change could not be checked')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Change my answer to this' })).not.toBeInTheDocument();
});

it('says every danger in words', async () => {
  renderApp(<GraphScreen />, { answers: ANSWERS, doneActions: DONE, path: '/graph' });
  const fan = within(await screen.findByRole('group', { name: 'Candidates' }));
  expect(fan.getByRole('button', { name: /Death cap/ })).toHaveTextContent('Deadly');
  for (const branch of document.querySelectorAll('[data-danger]:has(button)'))
    expect(branch).toHaveTextContent(/\((deadly|poisonous)\)/);
});
