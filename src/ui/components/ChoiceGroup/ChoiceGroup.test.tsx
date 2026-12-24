import { useState } from 'react';
import { expect, it } from 'vitest';
import { render, screen, userEvent } from '@/test/render';
import { ChoiceCard } from '../ChoiceCard';
import { ChoiceGroup } from './ChoiceGroup';

function Example() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <ChoiceGroup label="Which one?" value={value} onChange={setValue}>
      {['a', 'b', 'c'].map((id) => (
        <ChoiceCard key={id} value={id} label={id} />
      ))}
    </ChoiceGroup>
  );
}

it('chooses one of any number of cards, by pointer and by keyboard', async () => {
  const user = userEvent.setup();
  render(<Example />);
  expect(screen.getByRole('radiogroup', { name: 'Which one?' })).toBeInTheDocument();
  await user.click(screen.getByRole('radio', { name: 'b' }));
  expect(screen.getByRole('radio', { name: 'b' })).toBeChecked();
  await user.keyboard('{ArrowDown}');
  expect(screen.getByRole('radio', { name: 'c' })).toBeChecked();
  expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1);
});
