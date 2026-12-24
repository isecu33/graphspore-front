import { expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import { StageTrack } from './StageTrack';

const stages = ['one', 'two', 'three'].map((id) => ({ id, label: id }));

it('marks what is done and where you are', () => {
  render(<StageTrack stages={stages} value="two" label="Open the path" />);
  expect(screen.getByTitle('one')).toHaveAttribute('data-done');
  expect(screen.getByTitle('two')).toHaveAttribute('data-current');
  expect(screen.getByTitle('three')).not.toHaveAttribute('data-done');
});

it('is one button with one name', async () => {
  const onClick = vi.fn();
  render(<StageTrack stages={stages} value={null} label="Open the path" onClick={onClick} />);
  await userEvent.click(screen.getByRole('button', { name: 'Open the path' }));
  expect(onClick).toHaveBeenCalledOnce();
});
