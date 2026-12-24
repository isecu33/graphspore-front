import { Button } from '@mantine/core';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { render, screen, userEvent, waitFor } from '@/test/render';
import { Sheet } from './index';

function Nested({ onClose }: { onClose: () => void }) {
  const [inner, setInner] = useState(false);
  return (
    <Sheet opened onClose={onClose} title="Outer" closeLabel="Close">
      <Button
        onClick={() => {
          setInner(true);
        }}
      >
        Open
      </Button>
      <Sheet
        fullHeight
        opened={inner}
        onClose={() => {
          setInner(false);
        }}
        title="Inner"
        closeLabel="Close"
      >
        text
      </Sheet>
    </Sheet>
  );
}

it('closes one sheet at a time with Escape', async () => {
  const onClose = vi.fn();
  render(<Nested onClose={onClose} />);
  await userEvent.click(await screen.findByRole('button', { name: 'Open' }));
  await screen.findByRole('dialog', { name: 'Inner' });
  await userEvent.keyboard('{Escape}');
  await waitFor(() => {
    expect(screen.queryByRole('dialog', { name: 'Inner' })).not.toBeInTheDocument();
  });
  expect(onClose).not.toHaveBeenCalled();
  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });
  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
});
