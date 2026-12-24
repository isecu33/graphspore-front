import { expect, it, vi } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import { BottomNav } from './BottomNav';

it('marks the open page and reports the pressed one', async () => {
  const onChange = vi.fn();
  render(
    <BottomNav
      aria-label="Sections"
      value="guide"
      onChange={onChange}
      items={[
        { id: 'guide', label: 'Guide', icon: null },
        { id: 'graph', label: 'Graph', icon: null },
      ]}
    />,
  );
  expect(screen.getByRole('button', { current: 'page' })).toHaveTextContent('Guide');
  await userEvent.click(screen.getByRole('button', { name: 'Graph' }));
  expect(onChange).toHaveBeenCalledWith('graph');
});
