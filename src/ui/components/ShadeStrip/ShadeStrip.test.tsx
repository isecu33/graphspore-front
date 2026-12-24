import { expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { ShadeStrip } from './index';

it('is one picture with a name', () => {
  render(<ShadeStrip shades={['#fff', '#eee']} label="Shades of white" />);
  expect(screen.getByRole('img', { name: 'Shades of white' }).children).toHaveLength(2);
});

it('shows nothing without shades', () => {
  render(<ShadeStrip shades={[]} label="Shades" />);
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
});
