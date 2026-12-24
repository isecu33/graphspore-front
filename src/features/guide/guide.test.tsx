import { http, HttpResponse } from 'msw';
import { expect, it, vi } from 'vitest';
import { DroppedAnswersNotice } from '@/features/session';
import { renderApp, type AppTestOptions } from '@/test/app';
import { act, screen, userEvent, waitFor, within } from '@/test/render';
import { identification } from '@/test/fixtures/results';
import { server } from '@/test/server';
import { GuideScreen } from './index';

const upToBase = { form: 'cap', under: 'gills', gill: 'white' };
const open = (options: AppTestOptions) =>
  renderApp(<GuideScreen />, {
    doneActions: ['spot', 'dig'],
    path: '/guide',
    ...options,
    settings: { language: 'en', ...options.settings },
  });
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name });
const radio = (name: string) => screen.findByRole('radio', { name });
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const enabled = async (name: string) => {
  await waitFor(() => {
    expect(button(name)).toBeEnabled();
  });
  return button(name);
};

it('shows an action and goes on to the first question', async () => {
  const app = open({ at: 'next', doneActions: [] });
  await heading('Stop and photograph it first');
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(screen.getByText('How it should look')).toBeInTheDocument();
  expect(screen.getByText('Common mistake')).toBeInTheDocument();
  await userEvent.click(await enabled('Continue'));
  await heading('What overall shape does it have?');
  expect(app.session().doneActions).toEqual(['spot']);
});

it('shows the warning under the picked choice and brings it into view before saving', async () => {
  const scroll = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  const app = open({ answers: upToBase, at: 'next' });
  await heading(/^Dig it up/);
  expect(button('Continue')).toBeDisabled();
  await userEvent.click(await radio('A bag or cup'));
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('A bag at the foot is a stop sign');
  expect((await radio('A bag or cup')).parentElement?.nextElementSibling).toContainElement(alert);
  expect(scroll).toHaveBeenCalledOnce();
  await userEvent.click(await enabled('Continue'));
  expect(app.session().answers.base).toBe('sac');
});

it('does not save a restored choice while its warning is out of sight', async () => {
  const app = open({ answers: { ...upToBase, base: 'sac' }, at: 'base' });
  await screen.findByRole('alert');
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 5000, 100, 100));
  await userEvent.click(await enabled('Continue'));
  expect(app.session().currentStep).toMatchObject({ id: 'base' });
  await userEvent.click(button('Continue'));
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 't:camp-phal' });
  });
});

it('does not go on when the warnings could not be checked', async () => {
  server.use(http.post('*/v1/identify/preview', () => new HttpResponse(null, { status: 400 })));
  open({ answers: upToBase, at: 'next' });
  await userEvent.click(await radio('No bag'));
  expect(await screen.findByRole('alert')).toHaveTextContent('could not check for warnings');
  expect(button('Continue')).toBeDisabled();
  server.resetHandlers();
  await userEvent.click(button('Try again'));
  await enabled('Continue');
});

it('keeps a picked choice that was not saved when the person looks at another screen', async () => {
  const app = open({ answers: upToBase, at: 'next' });
  await userEvent.click(await radio('No bag'));
  act(() => {
    app.session().openTab('graph');
  });
  act(() => {
    app.session().openTab('guide');
  });
  expect(await radio('No bag')).toBeChecked();
  expect(app.session().answers).not.toHaveProperty('base');
  expect(localStorage.getItem('graphspore.session')).toContain('"drafts":{"base":"plain"}');
});

it('stays on the open step with its choice when a setting changes what comes next', async () => {
  const app = open({ answers: upToBase, at: 'next' });
  await userEvent.click(await radio('No bag'));
  server.use(
    http.post('*/v1/identify', () =>
      HttpResponse.json({
        ...identification({ answers: upToBase, doneActions: [], settings: {} }),
        next: { kind: 'test', id: 't:camp-phal', stage: 'test' },
      }),
    ),
  );
  act(() => {
    app.session().updateSettings({ noKnife: true, region: 'europe' });
  });
  await waitFor(() => {
    expect(app.session().isUpdating).toBe(false);
  });
  expect(await radio('No bag')).toBeChecked();
  await userEvent.click(await enabled('Continue'));
  await heading('What is inside a young, closed one?');
  expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
  expect(button('Continue')).toBeDisabled();
});

it('goes on along the own path after going back', async () => {
  const app = open({ answers: upToBase, at: 'next' });
  await heading(/^Dig it up/);
  await userEvent.click(button('Previous step'));
  await heading(/colour are the gills/);
  await userEvent.click(button('Previous step'));
  await heading(/What is under the cap/);
  await userEvent.click(await enabled('Continue'));
  await heading(/colour are the gills/);
  await userEvent.click(await enabled('Continue'));
  await heading(/^Dig it up/);
  expect(app.session().answers).toEqual(upToBase);
});

it('leaves a step opened from another screen without saving', async () => {
  const app = open({ answers: upToBase, at: 'next' });
  await heading(/^Dig it up/);
  act(() => {
    app.session().goTo('gill', { returnTo: 'graph' });
  });
  await userEvent.click(await radio('Pink'));
  expect(button('Save and go back')).toBeInTheDocument();
  await userEvent.click(button('Go back without saving'));
  expect(app.path()).toBe('/graph');
  expect(app.session()).toMatchObject({ answers: { gill: 'white' }, drafts: {}, returnTo: null });
});

it('names every way out of a test in general words, and what it compares', async () => {
  open({ answers: { ...upToBase, base: 'plain' }, at: 'next' });
  await heading('What is inside a young, closed one?');
  expect(screen.getByText('Species it compares: Field mushroom · Death cap')).toBeInTheDocument();
  expect(await radio('None of these fits')).toBeInTheDocument();
  expect(await radio('Not sure')).toHaveAccessibleDescription(/not rule out any species/);
});

it('says which answers stopped counting', async () => {
  const app = renderApp(<DroppedAnswersNotice />, {
    answers: { form: 'pits', gill: 'white' },
    settings: { language: 'en' },
  });
  expect(await screen.findByRole('status')).toHaveTextContent('gill colour');
  expect(app.session().answers).toEqual({ form: 'pits' });
  await userEvent.click(button('Close this notice'));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

it('keeps the end of the guide apart from the step that is open', async () => {
  const app = open({ answers: { ...upToBase, base: 'plain', 't:camp-phal': 'a' }, at: 'gill' });
  await waitFor(() => {
    expect(app.session().isFinished).toBe(true);
  });
  expect(app.session().currentStep).toMatchObject({ id: 'gill' });
});

const atGills = { answers: { form: 'cap', under: 'gills' }, at: 'next' };

it('compares the choices and takes the one chosen there', async () => {
  const app = open(atGills);
  await userEvent.click(await screen.findByRole('button', { name: 'Compare examples' }));
  const panel = await screen.findByRole('dialog', { name: 'Compare examples' });
  const white = within(within(panel).getByRole('region', { name: 'White or cream' }));
  expect(white.getByText('Pale all over, like paper or milk.')).toBeInTheDocument();
  expect(white.getByRole('img', { name: 'Shades that count as White or cream' }).children).toHaveLength(3);
  expect(white.getByText(/Pink gills look warmer/)).toBeInTheDocument();
  // A choice without anything of its own yet still has its section.
  expect(within(panel).getByRole('region', { name: 'Dark brown to black' })).toBeInTheDocument();
  await userEvent.click(within(panel).getByRole('button', { name: 'Choose this: Pink' }));
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  expect(await radio('Pink')).toBeChecked();
  expect(app.session().answers).not.toHaveProperty('gill');
});

it('opens the examples of one choice without selecting it, and puts any choices side by side', async () => {
  const app = open(atGills);
  await userEvent.click(await screen.findByRole('button', { name: 'See examples of: White or cream' }));
  await userEvent.click(await screen.findByRole('button', { name: 'See side by side with: Pink' }));
  const panel = within(screen.getByRole('dialog', { name: 'Compare examples' }));
  expect(panel.getByText('White or cream versus Pink')).toBeInTheDocument();
  expect(panel.getAllByRole('button', { name: /^Choose this/ })).toHaveLength(2);
  await userEvent.click(panel.getByRole('checkbox', { name: 'Dark brown to black' }));
  expect(panel.getAllByRole('button', { name: /^Choose this/ })).toHaveLength(3);
  await userEvent.click(panel.getByRole('checkbox', { name: 'Dark brown to black' }));
  await userEvent.click(panel.getByRole('checkbox', { name: 'Pink' }));
  expect(panel.getByText('Pick at least two to compare them.')).toBeInTheDocument();
  expect(app.session().drafts).toEqual({});
});

it('has nothing to compare in a step without that content', async () => {
  open({ answers: upToBase, at: 'next' });
  await heading(/^Dig it up/);
  expect(screen.queryByRole('button', { name: /examples/ })).not.toBeInTheDocument();
});

it.each([
  ['White gills inside a white skin', true],
  ['None of these fits', true],
  ['Pinkish gills, no outer skin', false],
])('says in words, and not only in red, that a test result is alarming: %s', async (choice, isAlarming) => {
  open({ answers: { ...upToBase, base: 'plain' }, at: 'next' });
  await userEvent.click(await radio(choice));
  expect(await screen.findByRole('alert')).toHaveTextContent('The death cap grows from a white bag');
  expect(screen.queryAllByText('Take extreme care with this answer')).toHaveLength(isAlarming ? 1 : 0);
});

it('does not carry the warning of one choice over to another', async () => {
  open({ answers: upToBase, at: 'next' });
  await userEvent.click(await radio('A bag or cup'));
  await screen.findByRole('alert');
  await userEvent.click(await radio('No bag'));
  await enabled('Continue');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
