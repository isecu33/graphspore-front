import { expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { FactList } from './FactList';

it('says each state in words next to its fact', () => {
  render(
    <FactList
      facts={[
        {
          id: 'cap',
          label: 'Cap',
          value: 'Red',
          notes: ['Typical: brown'],
          state: 'conflict',
          stateLabel: 'Does not fit',
        },
        { id: 'stem', label: 'Stem', value: 'Smooth' },
      ]}
    />,
  );
  const [cap, stem] = screen.getAllByRole('term');
  expect(cap).toHaveTextContent('CapDoes not fit');
  expect(cap!.parentElement).toHaveAttribute('data-state', 'conflict');
  expect(stem!.parentElement).not.toHaveAttribute('data-state');
  expect(screen.getAllByRole('definition')[0]).toHaveTextContent('RedTypical: brown');
});
