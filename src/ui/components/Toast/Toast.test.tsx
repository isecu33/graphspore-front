import { act } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test/render';
import { Toast } from './index';

afterEach(() => {
  vi.useRealTimers();
});

it('says what happened, offers one action and closes by itself', () => {
  vi.useFakeTimers();
  const onAction = vi.fn();
  const onClose = vi.fn();
  render(
    <Toast title="Done" actionLabel="Undo" onAction={onAction} closeLabel="Close" onClose={onClose} duration={5000}>
      It can be undone.
    </Toast>,
  );
  expect(screen.getByRole('status')).toHaveTextContent('It can be undone.');
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(onAction).toHaveBeenCalledOnce();
  expect(onClose).not.toHaveBeenCalled();
  act(() => {
    vi.advanceTimersByTime(5000);
  });
  expect(onClose).toHaveBeenCalledOnce();
});
