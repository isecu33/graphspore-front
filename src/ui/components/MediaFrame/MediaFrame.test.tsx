import { expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { MediaFrame } from './MediaFrame';

it('is a figure named by nothing but its caption', () => {
  render(
    <MediaFrame caption="By someone" height="300px" action="Cut">
      <img alt="Torn white bag" />
    </MediaFrame>,
  );
  const figure = screen.getByRole('figure');
  expect(figure).toHaveTextContent('By someone');
  expect(figure).toHaveTextContent('Cut');
  expect(figure).toHaveStyle({ '--frame-height': '300px' });
});

it('is valid inside a button when it has no caption', () => {
  render(<MediaFrame ratio={1} data-testid="frame" />);
  expect(screen.getByTestId('frame').tagName).toBe('SPAN');
});
