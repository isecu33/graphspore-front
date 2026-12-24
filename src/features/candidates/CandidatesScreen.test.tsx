import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { expect, it, vi } from 'vitest';
import type { Candidate, Identification, SessionInput } from '@/api';
import { renderApp, type AppTestOptions } from '@/test/app';
import { bagWarning, candidates, identification } from '@/test/fixtures/results';
import { server } from '@/test/server';
import { CandidatesScreen } from './CandidatesScreen';

const ANSWERS = { form: 'cap', under: 'gills', gill: 'white' };
const [deathCap, fieldMushroom] = candidates as [Candidate, Candidate];

const open = (options: AppTestOptions = {}) =>
  renderApp(<CandidatesScreen />, { answers: ANSWERS, doneActions: ['spot', 'dig'], path: '/candidates', ...options });
const changeResult = (changes: Partial<Identification>) => {
  server.use(
    http.post<never, SessionInput>('*/v1/identify', async ({ request }) =>
      HttpResponse.json({ ...identification(await request.json()), ...changes }),
    ),
  );
};
const cardOf = async (name: string) => {
  const heading = await screen.findByRole('heading', { level: 3, name });
  return within(heading.closest('article')!);
};

it('never presents the result as an identification', async () => {
  open();
  expect(
    await screen.findByRole('heading', { level: 1, name: '2 candidates to take to an expert' }),
  ).toBeInTheDocument();
  expect(screen.getByText('Do not eat it')).toBeInTheDocument();
  expect(screen.getByText(/the more dangerous one comes first/)).toBeInTheDocument();
});

it('uses the singular, and no order, for a single candidate', async () => {
  changeResult({ candidates: [deathCap] });
  open();
  expect(
    await screen.findByRole('heading', { level: 1, name: 'One candidate to take to an expert' }),
  ).toBeInTheDocument();
  expect(screen.queryByText(/the more dangerous one comes first/)).not.toBeInTheDocument();
});

it('counts exactly the rows of the data sheet', async () => {
  const candidate: Candidate = {
    ...deathCap,
    fits: ['form', 'under'],
    possible: ['gill'],
    weakSupport: ['t:camp-phal'],
    conflicts: [],
    unchecked: ['base'],
  };
  changeResult({ candidates: [candidate] });
  open({ answers: { ...ANSWERS, 't:camp-phal': 'b' } });
  const card = await cardOf('Death cap');
  expect(
    card.getByText(
      'Fits: 2. Possible, not typical: 1. Matches, but is not enough to rule others out: 1. Does not fit: 0. Not checked: 1.',
    ),
  ).toBeInTheDocument();
  expect(card.getAllByText('Fits')).toHaveLength(2);
  expect(card.getAllByText('Possible, not typical')).toHaveLength(1);
  // A weak test is a clue and not a fit.
  expect(card.getAllByText('Matches, but is not enough to rule others out')).toHaveLength(1);
  expect(card.getByRole('button', { name: 'Not checked yet (1)' })).toBeInTheDocument();
});

it('names the species a result points to and its danger, whichever side of the test it is on', async () => {
  open({ answers: { ...ANSWERS, 't:camp-phal': 'b' } });
  expect(
    (await screen.findAllByText('The result points to a dangerous species: Death cap (deadly).')).length,
  ).toBeGreaterThan(0);
});

it('does not call a species safe when a result points to one that is not poisonous', async () => {
  open({ answers: { ...ANSWERS, 't:camp-phal': 'a' } });
  const [result] = await screen.findAllByText(/^The result points to: Field mushroom/);
  expect(result).toHaveTextContent('One test does not confirm it, so repeat it.');
});

it('shows every test of a mix-up, and a mix-up that matches a result is never folded', async () => {
  const pending = { mixupId: 'white-amanita-field-mushroom', stop: [], tests: [] };
  changeResult({
    lookalikes: [],
    mixups: [
      ...Array.from({ length: 4 }, () => pending),
      {
        mixupId: 'white-amanita-field-mushroom',
        stop: [],
        tests: [
          { testId: 't:camp-phal', outcome: 'pointsTo', pointsTo: 'phal' },
          { testId: 't:camp-phal', outcome: 'pending', pointsTo: null },
        ],
      },
    ],
  });
  // Repeated ids only happen in this test.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  open();
  const result = await screen.findByText('The result points to a dangerous species: Death cap (deadly).');
  const card = within(result.closest('article')!);
  expect(
    card.getByRole('button', {
      name: 'Test still to do, to tell Field mushroom from Death cap: Slice a young one lengthwise',
    }),
  ).toBeInTheDocument();
  const folded = screen.getByRole('button', { name: /^2 more mix-ups/ });
  // The dangerous species stay in sight.
  expect(folded).toHaveTextContent('Destroying angel, Death cap');
});

it('opens a pending test and comes back to the candidates', async () => {
  const app = open();
  const [pending] = await screen.findAllByRole('button', { name: /^Test still to do/ });
  await userEvent.click(pending!);
  expect(app.session().currentStep).toMatchObject({ kind: 'test', id: 't:camp-phal' });
  expect(app.session().returnTo).toBe('candidates');
});

it('uses the same name for a species everywhere with Latin names first', async () => {
  open({ settings: { latinFirst: true } });
  expect(await cardOf('Amanita phalloides')).toBeDefined();
  expect(
    screen.getAllByRole('heading', { name: /^Agaricus campestris\s*is mistaken for.*Amanita phalloides$/ }).length,
  ).toBeGreaterThan(0);
  expect(screen.queryByRole('heading', { name: /Field mushroom/ })).not.toBeInTheDocument();
});

it('names the answers that do not fit a deadly species that is still possible', async () => {
  changeResult({
    candidates: [fieldMushroom],
    stillPossibleDangers: [{ ...deathCap, conflicts: ['gill'], inRegion: false }],
  });
  const app = open();
  expect(await screen.findByText('Deadly species still possible')).toBeInTheDocument();
  expect(screen.getByText('Death cap (deadly), not recorded in your region')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Gill colour' }));
  expect(app.session().currentStep).toMatchObject({ id: 'gill' });
});

it('says why there are no candidates', async () => {
  open({ answers: { form: 'cap' } });
  expect(await screen.findByRole('heading', { level: 1, name: 'No candidates yet' })).toBeInTheDocument();
});

it('says that an unknown mushroom is not harmless', async () => {
  changeResult({ candidates: [] });
  open();
  expect(await screen.findByRole('heading', { level: 1, name: 'No good match in this app' })).toBeInTheDocument();
  expect(screen.getByText(/does not make it harmless/)).toBeInTheDocument();
});

it('puts everything dangerous and unfinished in the summary for an expert', async () => {
  changeResult({
    candidates: [fieldMushroom],
    stillPossibleDangers: [deathCap],
    warnings: [bagWarning],
  });
  const user = userEvent.setup();
  open();
  await user.click(await screen.findByRole('button', { name: 'Copy a summary for an expert' }));
  expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  const text = await navigator.clipboard.readText();
  expect(text).toContain('Region: Anywhere');
  expect(text).toContain('- Gill colour: White or cream');
  expect(text).toContain('App candidates, unconfirmed:\n- Agaricus campestris = Field mushroom');
  expect(text).toContain('Deadly species still possible:\n- Amanita phalloides = Death cap (deadly)');
  expect(text).toContain('Warning signs that match:\n- Destroying angel, Death cap: matches on gill colour');
  expect(text).toContain('Tests still to do:\n- Slice a young one lengthwise (to tell Field mushroom from Death cap)');
  expect(text).toContain('- A bag at the foot is a stop sign');
});

it('shows the summary when the browser does not let it be copied', async () => {
  const user = userEvent.setup();
  open();
  const button = await screen.findByRole('button', { name: 'Copy a summary for an expert' });
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('blocked'));
  await user.click(button);
  await waitFor(() => {
    expect(screen.getByLabelText(/Copying was blocked/)).toHaveDisplayValue(/Unidentified mushroom/);
  });
});

it('shows nothing as a result while the answers cannot be checked', async () => {
  server.use(http.post('*/v1/identify', () => new HttpResponse(null, { status: 400 })));
  const app = open();
  await waitFor(() => {
    expect(app.session().error).not.toBeNull();
  });
  expect(screen.getByText('Do not eat it')).toBeInTheDocument();
  expect(screen.queryByRole('article')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Someone has already eaten it' })).toBeInTheDocument();
});

const FIELD_DONE = { ...ANSWERS, base: 'plain', 't:camp-phal': 'a' };

it('gives the whole result without the print and offers it for later', async () => {
  const app = open({ answers: FIELD_DONE });
  const card = (await screen.findByRole('heading', { name: 'Confirm at home with a spore print' })).closest('section')!;
  expect(card).toHaveTextContent('This is optional.');
  expect(card).toHaveTextContent('one whole specimen');
  expect(await cardOf('Death cap')).toBeDefined();
  expect(screen.queryByText(/There are steps left/)).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Continue with the guide' })).not.toBeInTheDocument();
  await userEvent.click(within(card).getByRole('button', { name: 'I am home now' }));
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'spore' });
  });
  expect(app.path()).toBe('/guide');
  // The print is what comes next now, and the result still is not called unfinished.
  expect(screen.queryByText(/There are steps left/)).not.toBeInTheDocument();
});

it('does not speak of the print while there is something to look at in the field', async () => {
  open();
  expect(await screen.findByText(/There are steps left/)).toBeInTheDocument();
  expect(screen.queryByText('Confirm at home with a spore print')).not.toBeInTheDocument();
});

it('lists the key traits of a possible Amanita, answered or not, and opens their steps', async () => {
  const app = open();
  const group = (await screen.findByRole('heading', { name: 'Key traits of the genus Amanita' })).closest('section')!;
  expect(within(group).getByRole('button', { name: 'Gill colour White or cream' })).toBeInTheDocument();
  const volva = within(group).getByRole('button', { name: 'Volva Stem base: Not checked' });
  // The fixture has no question about the ring, so there is nothing to open for it.
  expect(within(group).getAllByRole('button')).toHaveLength(2);
  await userEvent.click(volva);
  expect(app.session()).toMatchObject({ currentStep: { id: 'base' }, returnTo: 'candidates' });
});

it('has no key traits for other groups', async () => {
  changeResult({ candidates: [fieldMushroom] });
  open();
  await cardOf('Field mushroom');
  expect(screen.queryByRole('heading', { name: /^Traits of/ })).not.toBeInTheDocument();
});

it('restarts from the end of the screen', async () => {
  const app = open();
  await userEvent.click(await screen.findByRole('button', { name: 'Restart' }));
  expect(app.session()).toMatchObject({ answers: {}, hasPrevious: true });
  expect(app.path()).toBe('/guide');
});

it('keeps the order and the danger of the API, in words and not only in red', async () => {
  changeResult({ candidates: [fieldMushroom, { ...deathCap, inRegion: false }] });
  open();
  await cardOf('Death cap');
  const names = screen
    .getAllByRole('article')
    .slice(0, 2)
    .map((card) => within(card).getAllByRole('heading')[0]?.textContent);
  expect(names).toEqual(['Field mushroom', 'Death cap']);
  const danger = await cardOf('Death cap');
  expect(danger.getByText('Deadly')).toBeInTheDocument();
  expect(danger.getByText(/Our sources do not record it|not record/i)).toBeInTheDocument();
  expect((await cardOf('Field mushroom')).getByText('Has dangerous lookalikes')).toBeInTheDocument();
});

it('shows in the data sheet exactly what the API judged, with the answer of the person', async () => {
  open();
  const card = await cardOf('Field mushroom');
  await userEvent.click(card.getByRole('button', { name: 'Species data sheet' }));
  const row = (await card.findByText('Gill colour')).closest('div')!;
  expect(row).toHaveTextContent('Does not fit');
  expect(row).toHaveTextContent('White or cream');
  expect(row).toHaveTextContent('Typical: pink, dark brown to black');
});

it('names the shape when a warning sign follows from it and not from an answer of the person', async () => {
  changeResult({
    answers: { form: 'pits', under: 'pits' },
    droppedAnswers: ['under'],
    mixups: [{ mixupId: 'white-amanita-field-mushroom', stop: ['under'], tests: [] }],
  });
  open({ answers: { form: 'pits', under: 'gills' } });
  const [sign] = await screen.findAllByText(/overall shape/);
  expect(sign).toBeInTheDocument();
  expect(screen.queryByText(/underside/)).not.toBeInTheDocument();
});

it('does not give an old summary while the last answer is being checked', async () => {
  const app = open();
  const copy = await screen.findByRole('button', { name: 'Copy a summary for an expert' });
  server.use(
    http.post('*/v1/identify', async () => {
      await delay('infinite');
    }),
  );
  act(() => {
    app.session().answer('gill', 'pink', { returnTo: 'candidates' });
  });
  await waitFor(() => {
    expect(copy).toBeDisabled();
  });
});

async function summaryOf(options: AppTestOptions) {
  const user = userEvent.setup();
  open(options);
  await user.click(await screen.findByRole('button', { name: /^(Copy a summary|Copiar)/ }));
  return navigator.clipboard.readText();
}

it('tells an expert what was not seen, what was tested and where', async () => {
  changeResult({ candidates: [{ ...deathCap, inRegion: false }] });
  const text = await summaryOf({
    answers: { ...ANSWERS, base: 'unsure', 't:camp-phal': 'b' },
    settings: { region: 'europe', latinFirst: true },
  });
  expect(text).toContain('Region: Europe');
  expect(text).toContain('- Stem base: Not sure');
  expect(text).toContain('- Death cap = Amanita phalloides (deadly), not recorded in your region');
  expect(text).toContain('Tests done:\n- Slice a young one lengthwise');
  expect(text).toContain('The result points to: Amanita phalloides (deadly).');
  expect(text).not.toContain('Tests still to do');
});

it('does not say in the summary that nothing fits when it is too early to know', async () => {
  const text = await summaryOf({ answers: { form: 'cap' } });
  expect(text).toContain('No candidates yet');
  expect(text).not.toContain('No species in the app fits');
});

it('offers no print when there is none left, and no second button for someone at home', async () => {
  const app = open({ answers: FIELD_DONE });
  await screen.findByRole('button', { name: 'I am home now' });
  act(() => {
    app.session().setAtHome(true);
  });
  await waitFor(() => {
    expect(screen.queryByRole('button', { name: 'I am home now' })).not.toBeInTheDocument();
  });
  expect(screen.getByRole('heading', { name: 'Confirm at home with a spore print' })).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: 'Continue with the guide' })).toBeInTheDocument();
  changeResult({ laterSteps: [] });
  act(() => {
    app.session().setAtHome(false);
    app.session().updateSettings({ noOvernight: true });
  });
  await waitFor(() => {
    expect(screen.queryByRole('heading', { name: 'Confirm at home with a spore print' })).not.toBeInTheDocument();
  });
});

it('tells an unclear key trait from one that nobody looked at', async () => {
  open({ answers: { ...ANSWERS, base: 'unsure' } });
  expect(await screen.findByRole('button', { name: 'Volva Stem base: Not sure' })).toBeInTheDocument();
});
