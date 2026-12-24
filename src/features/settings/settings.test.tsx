import { expect, it, vi } from 'vitest';
import { renderApp } from '@/test/app';
import { screen, userEvent, waitFor } from '@/test/render';
import { SettingsDrawer } from './index';

const answers = { form: 'cap' };

it('changes a setting without moving the person', async () => {
  const app = renderApp(<SettingsDrawer opened onClose={vi.fn()} />, {
    answers,
    doneActions: ['spot'],
    settings: { language: 'en' },
  });
  await waitFor(() => {
    expect(app.session().currentStep).toMatchObject({ id: 'under' });
  });
  await userEvent.click(await screen.findByRole('switch', { name: 'I have no knife' }));
  expect(app.session().settings.noKnife).toBe(true);
  expect(app.session().currentStep).toMatchObject({ id: 'under' });
});

it('has the switch for being home with this mushroom', async () => {
  const app = renderApp(<SettingsDrawer opened onClose={vi.fn()} />, { answers, settings: { language: 'en' } });
  const home = await screen.findByRole('switch', { name: /^I am home with this mushroom/ });
  await userEvent.click(home);
  expect(app.session().atHome).toBe(true);
  // Without a print there is nothing to do at home.
  await userEvent.click(screen.getByRole('switch', { name: /^I cannot wait for a spore print/ }));
  expect(home).toBeDisabled();
});
