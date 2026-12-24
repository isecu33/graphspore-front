import { expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { ColumnStrip } from './index';

it('takes any number of columns and lets more than two be swiped', () => {
  const columns = ['a', 'b', 'c'].map((id) => ({ id, cells: [`${id} name`, `${id} photo`] }));
  const { rerender } = render(<ColumnStrip data-testid="strip" columns={columns} />);
  const strip = screen.getByTestId('strip');
  expect(strip.children).toHaveLength(3);
  expect(strip).toHaveAttribute('data-scrolls');
  rerender(<ColumnStrip data-testid="strip" columns={columns.slice(0, 2)} />);
  expect(strip).not.toHaveAttribute('data-scrolls');
});
