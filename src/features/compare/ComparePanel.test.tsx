import { expect, it, vi } from 'vitest';
import type { Choice } from '@/api';
import { renderApp } from '@/test/app';
import { content } from '@/test/fixtures/content';
import { screen, userEvent, within } from '@/test/render';
import { ComparePanel } from './index';

const gill = content.questions.find(({ id }) => id === 'gill')!.choices;
const [white, pink] = gill as [Choice, Choice];
const open = (choices: readonly Choice[], props: { openAt?: string[]; picked?: string } = {}) => {
  const onChoose = vi.fn();
  const onClose = vi.fn();
  renderApp(
    <ComparePanel
      stepId="gill"
      choices={choices}
      openAt={props.openAt ?? []}
      picked={props.picked ?? null}
      onChoose={onChoose}
      onClose={onClose}
    />,
    { settings: { language: 'en' } },
  );
  return { onChoose, onClose };
};

it('shows a choice without description, shades, examples or mix-ups with what there is', async () => {
  const empty: Choice = { ...pink, hint: '', swatch: null, mediaKey: 'nothing/here' };
  open([empty, white]);
  const section = within(await screen.findByRole('region', { name: 'Pink' }));
  expect(section.queryByRole('img')).not.toBeInTheDocument();
  expect(section.getAllByRole('button')).toHaveLength(1);
});

it('does not speak of a choice that does not apply to this mushroom', async () => {
  open([white, gill[2]!]);
  const section = within(await screen.findByRole('region', { name: 'White or cream' }));
  expect(section.queryByText(/Pink/)).not.toBeInTheDocument();
});

it('asks for more when there is only one choice to put side by side', async () => {
  open([white]);
  await userEvent.click(await screen.findByRole('radio', { name: 'Side by side' }));
  expect(screen.getByRole('status')).toHaveTextContent('Pick at least two');
  expect(screen.queryByRole('button', { name: /^Choose this/ })).not.toBeInTheDocument();
});

it('names the answer the person already has, and closes before it gives the choice', async () => {
  const { onChoose, onClose } = open([white, pink], { picked: 'pink' });
  const section = within(await screen.findByRole('region', { name: 'Pink' }));
  expect(section.getByText('Your answer')).toBeInTheDocument();
  await userEvent.click(section.getByRole('button', { name: 'Keep this one: Pink' }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith('pink');
  expect(onClose).toHaveBeenCalledOnce();
});
