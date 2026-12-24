import { expect, it } from 'vitest';
import { renderApp } from '@/test/app';
import { screen, userEvent } from '@/test/render';
import { EmergencyButton } from './index';

const openFor = async (region: string) => {
  renderApp(<EmergencyButton />, { settings: { language: 'en', region } });
  await userEvent.click(screen.getByRole('button', { name: 'Someone has already eaten it' }));
  expect(await screen.findByRole('dialog', { name: 'Already eaten' })).toHaveTextContent('Call the emergency number');
};
const numbers = () => screen.getAllByRole('link', { name: /^Call/ }).map((link) => link.getAttribute('href'));

it('lists the numbers of every region when none is chosen', async () => {
  await openFor('any');
  expect(numbers()).toEqual(['tel:915620420', 'tel:112', 'tel:18002221222']);
});

it('puts the numbers of the chosen region first and folds the others', async () => {
  await openFor('north_america');
  expect(numbers()).toEqual(['tel:18002221222']);
  await userEvent.click(screen.getByRole('button', { name: 'Numbers for other places' }));
  expect(await screen.findByRole('link', { name: /^Call 112/ })).toBeInTheDocument();
});

it('says so when there is no number for the region, and keeps the others in reach', async () => {
  await openFor('oceania');
  expect(screen.getByText(/We do not have a number for your region/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Numbers for other places' }));
  await screen.findByRole('link', { name: /^Call 112/ });
  expect(numbers()).toHaveLength(3);
});
