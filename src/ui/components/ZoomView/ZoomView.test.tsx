import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen, userEvent } from '@/test/render';
import { ZoomView } from './index';

it('zooms in steps, back with a double tap, and reports a picture that fails', async () => {
  const onImageError = vi.fn();
  render(
    <ZoomView src="a.jpg" alt="Cap" height="300px" zoomInLabel="In" zoomOutLabel="Out" onImageError={onImageError} />,
  );
  const picture = screen.getByRole('img', { name: 'Cap' });
  const [closer, away] = [screen.getByRole('button', { name: 'In' }), screen.getByRole('button', { name: 'Out' })];
  expect(away).toBeDisabled();
  for (let step = 0; step < 3; step++) await userEvent.click(closer);
  expect(closer).toBeDisabled();
  await userEvent.dblClick(picture);
  expect(away).toBeDisabled();
  fireEvent.error(picture);
  expect(onImageError).toHaveBeenCalledOnce();
});
