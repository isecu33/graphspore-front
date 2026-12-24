import { Button } from '@mantine/core';
import { expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import { ChoiceCard } from './ChoiceCard';

it('is a radio named by its label only', () => {
  render(
    <ChoiceCard value="sac" label="Sac" description="Like a torn bag" media={<img alt="Torn white bag" />} checked />,
  );
  const card = screen.getByRole('radio', { name: 'Sac' });
  expect(card).toBeChecked();
  expect(card).toHaveAccessibleDescription('Like a torn bag');
  expect(card).not.toHaveAttribute('data-full-width');
});

it('takes a full row without a picture', () => {
  render(<ChoiceCard value="unsure" label="Not sure" />);
  expect(screen.getByRole('radio')).toHaveAttribute('data-full-width');
});

it('keeps its extra control apart from the choice', async () => {
  const onOpen = vi.fn();
  render(<ChoiceCard value="sac" label="Sac" action={<Button onClick={onOpen}>Examples</Button>} />);
  await userEvent.click(screen.getByRole('button', { name: 'Examples' }));
  expect(onOpen).toHaveBeenCalledOnce();
  expect(screen.getByRole('radio', { name: 'Sac' })).not.toBeChecked();
});

it('shows a colour when there is no picture', () => {
  render(<ChoiceCard value="red" label="Red" swatch="rgb(200, 0, 0)" />);
  expect(document.querySelector('.swatch')).toHaveStyle({ background: 'rgb(200, 0, 0)' });
});
