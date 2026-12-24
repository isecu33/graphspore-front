import { Accordion, Stack, Text } from '@mantine/core';
import type { ReactNode } from 'react';

interface FoldedListProps {
  label: string;
  /** What is inside, so that nothing dangerous hides behind a number. */
  description?: string;
  children: ReactNode;
}

/** Cards behind one line, to keep the page short. */
export function FoldedList({ label, description, children }: FoldedListProps) {
  return (
    <Accordion>
      <Accordion.Item value="more">
        <Accordion.Control>
          {label}
          {description && (
            <Text size="sm" c="dimmed">
              {description}
            </Text>
          )}
        </Accordion.Control>
        <Accordion.Panel>
          <Stack>{children}</Stack>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}
