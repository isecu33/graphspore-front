import { expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { AppFrame } from './AppFrame';

it('puts the header, the page and the navigation in order', () => {
  render(
    <AppFrame header="Top" navigation="Bottom" data-testid="frame">
      Page
    </AppFrame>,
  );
  expect(screen.getByTestId('frame')).toHaveTextContent('TopPageBottom');
  expect(screen.getByRole('main')).toHaveTextContent('Page');
  expect(screen.getByTestId('frame')).toHaveAttribute('data-with-navigation');
});
