import { render } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, expect, it, vi } from 'vitest';
import * as start from '@/features/start';
import { screen, userEvent, waitFor } from '@/test/render';
import { server } from '@/test/server';
import { App } from './App';

const save = (session: object) => {
  localStorage.setItem('graphspore.session', JSON.stringify({ version: 1, settings: { language: 'en' }, ...session }));
};
const everything = { form: 'cap', under: 'gills', gill: 'white', base: 'sac', 't:camp-phal': 'b' };

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

it('opens the start screen without navigation', async () => {
  save({});
  render(<App />);
  expect(await screen.findByRole('heading', { level: 1 })).toHaveFocus();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  expect(document.documentElement).toHaveAttribute('lang', 'en');
});

it('sends someone who has not started to the start screen', async () => {
  save({});
  window.history.replaceState(null, '', '/graph');
  render(<App />);
  await waitFor(() => {
    expect(window.location.pathname).toBe('/');
  });
});

it('goes on where the person was, and moves between the main screens', async () => {
  save({ answers: { form: 'cap' }, cursor: { kind: 'next' } });
  render(<App />);
  expect(await screen.findByRole('button', { name: 'Guide', current: 'page' })).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Candidates' }));
  expect(window.location.pathname).toBe('/candidates');
  await userEvent.click(screen.getByRole('button', { name: /^Open the decision graph. Current stage/ }));
  expect(window.location.pathname).toBe('/graph');
});

it('ends in the candidates', async () => {
  save({ answers: everything, doneActions: ['spot', 'dig'], cursor: { kind: 'next' } });
  render(<App />);
  await waitFor(() => {
    expect(window.location.pathname).toBe('/candidates');
  });
});

it('restarts with one tap from the header, and undoes it', async () => {
  save({ answers: { form: 'cap' }, cursor: { kind: 'next' } });
  window.history.replaceState(null, '', '/graph');
  render(<App />);
  await userEvent.click(await screen.findByRole('button', { name: 'Restart' }));
  expect(await screen.findByRole('heading', { name: 'Stop and photograph it first' })).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Restart' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(window.location.pathname).toBe('/graph');
  expect(screen.queryByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
  expect(await screen.findByRole('button', { name: 'Restart' })).toBeInTheDocument();
});

it('opens the settings from the header', async () => {
  save({});
  render(<App />);
  await userEvent.click(await screen.findByRole('button', { name: 'Settings' }));
  expect(await screen.findByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
});

it('says that the connection is lost and tries again', async () => {
  save({});
  server.use(http.get('*/v1/content', () => new HttpResponse(null, { status: 400 })));
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'No connection to the guide' })).toBeInTheDocument();
  server.resetHandlers();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('heading', { name: 'GraphSpore' })).toBeInTheDocument();
});

it('warns above the screen when the answers could not be checked', async () => {
  save({ answers: { form: 'cap' }, cursor: { kind: 'next' } });
  server.use(http.post('*/v1/identify', () => new HttpResponse(null, { status: 400 })));
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent('Your answers could not be checked');
  expect(screen.getByRole('alert')).toHaveTextContent('do not decide anything about this mushroom');
});

it('offers a way out when a screen crashes', async () => {
  save({});
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(start, 'StartScreen').mockImplementation(() => {
    throw new Error('crash');
  });
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Something went wrong in the app' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
});
