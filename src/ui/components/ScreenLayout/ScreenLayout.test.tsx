import { expect, it, vi } from 'vitest';
import { render, screen } from '@/test/render';
import { ScreenLayout } from './ScreenLayout';

it('focuses the title and goes to the top for each new screen', () => {
  const scrollTo = vi.spyOn(window, 'scrollTo');
  const { rerender } = render(<ScreenLayout title="First" screenKey="a" />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  rerender(<ScreenLayout title="Second" screenKey="b" />);
  expect(screen.getByRole('heading', { name: 'Second' })).toHaveFocus();
  expect(scrollTo).toHaveBeenCalledTimes(2);
});

it('leaves the focus alone while a sheet is open', () => {
  render(
    <>
      <div role="dialog" />
      <ScreenLayout title="First" />
    </>,
  );
  expect(screen.getByRole('heading')).not.toHaveFocus();
});

it('shows the actions after the content', () => {
  render(
    <ScreenLayout actions="Continue" data-testid="layout">
      Question
    </ScreenLayout>,
  );
  expect(screen.getByTestId('layout')).toHaveTextContent('QuestionContinue');
});
