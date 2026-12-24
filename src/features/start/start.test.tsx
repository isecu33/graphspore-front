import { expect, it } from 'vitest';
import { renderApp } from '@/test/app';
import { screen, userEvent } from '@/test/render';
import { StartScreen } from './index';

it('warns before anything else and begins', async () => {
  const app = renderApp(<StartScreen />, { settings: { language: 'en' } });
  expect(screen.getByRole('alert')).toHaveTextContent('never says what can be eaten');
  expect(screen.getByRole('button', { name: 'Someone has already eaten it' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'I have a mushroom in front of me' }));
  expect(app.path()).toBe('/guide');
});

it('starts an example at once, and the mushroom that was open can be brought back', async () => {
  const app = renderApp(<StartScreen />, { answers: { form: 'pits' }, at: 'start', settings: { language: 'en' } });
  expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Go back to the previous mushroom' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Practise with an example' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Greenish cap under an oak' }));
  expect(app.session().answers.form).toBe('cap');
  await userEvent.click(await screen.findByRole('button', { name: 'Go back to the previous mushroom' }));
  expect(app.session().answers).toEqual({ form: 'pits' });
  expect(app.path()).toBe('/guide');
});
