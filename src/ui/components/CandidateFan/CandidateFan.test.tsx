import { expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import { CandidateFan } from './CandidateFan';

it('draws one curve per item, thicker for more weight, and reports the chosen one', async () => {
  const onChange = vi.fn();
  render(
    <CandidateFan
      aria-label="Results"
      value="a"
      onChange={onChange}
      items={[
        { id: 'a', label: 'First', weight: 1, danger: true, note: 'Deadly' },
        { id: 'b', label: 'Second', weight: 0.5 },
        { id: 'c', label: 'Third', weight: 0 },
      ]}
    />,
  );
  const curves = [...document.querySelectorAll('path')];
  expect(curves.map((curve) => curve.getAttribute('stroke-width'))).toEqual(['6', '3', '1.5']);
  expect(curves[0]).toHaveAttribute('data-danger');
  expect(screen.getByRole('button', { pressed: true })).toHaveTextContent('FirstDeadly');
  await userEvent.click(screen.getByRole('button', { name: 'Second' }));
  expect(onChange).toHaveBeenCalledWith('b');
});
