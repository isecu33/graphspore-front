import { expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import { RowButton } from './index';

it('is one button with both lines as its name', async () => {
  const onClick = vi.fn();
  render(<RowButton label="Ring" description="not checked" onClick={onClick} />);
  await userEvent.click(screen.getByRole('button', { name: 'Ring not checked' }));
  expect(onClick).toHaveBeenCalledOnce();
});
