import { expect, it, vi } from 'vitest';
import { render, screen, userEvent, within } from '@/test/render';
import { DecisionTimeline } from './DecisionTimeline';

it('lists stages, decisions and any number of branches', async () => {
  const openNode = vi.fn();
  const openBranch = vi.fn();
  render(
    <DecisionTimeline classNames={{ node: 'extra' }}>
      <DecisionTimeline.Stage label="First stage" />
      <DecisionTimeline.Node label="Colour" value="Red" note="Does not fit" status="conflict" onClick={openNode}>
        {['Blue', 'Green', 'Grey'].map((color) => (
          <DecisionTimeline.Branch key={color} label={color} description="Another end" danger onClick={openBranch} />
        ))}
      </DecisionTimeline.Node>
      <DecisionTimeline.Stage label="Later" pending />
    </DecisionTimeline>,
  );
  const [stage, node, later] = screen.getAllByRole('listitem');
  expect(stage).toHaveTextContent('First stage');
  expect(node).toHaveClass('extra');
  expect(later).toHaveAttribute('data-pending');
  const [decision, ...branches] = within(node!).getAllByRole('button');
  expect(decision).toHaveAttribute('data-status', 'conflict');
  expect(branches).toHaveLength(3);
  await userEvent.click(decision!);
  await userEvent.click(branches[1]!);
  expect(openNode).toHaveBeenCalledOnce();
  expect(openBranch).toHaveBeenCalledOnce();
});

it('refuses parts outside the timeline', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(() => render(<DecisionTimeline.Stage label="Alone" />)).toThrow('inside <DecisionTimeline>');
});
