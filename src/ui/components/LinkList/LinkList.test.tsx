import { expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import { LinkList } from './LinkList';

it('names every link and keeps the page open', () => {
  render(
    <LinkList
      label="Sources"
      links={[
        { title: 'One', url: 'https://one.example/' },
        { title: 'Two', url: 'https://two.example/' },
      ]}
    />,
  );
  expect(screen.getByText(/^Sources/)).toHaveTextContent('Sources: One; Two');
  expect(screen.getByRole('link', { name: 'Two' })).toHaveAttribute('target', '_blank');
});

it('is nothing without links', () => {
  render(<LinkList label="Sources" links={[]} />);
  expect(screen.queryByText(/Sources/)).not.toBeInTheDocument();
});
