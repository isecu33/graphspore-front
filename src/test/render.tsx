import { MantineProvider } from '@mantine/core';
import { render as renderPlain, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { cssVariablesResolver, Sheet, theme } from '@/ui';

export { act, fireEvent, renderHook, screen, waitFor, within } from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';

export function UiProvider({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} env="test">
      <Sheet.Stack>{children}</Sheet.Stack>
    </MantineProvider>
  );
}

/** Renders with the theme only. For screens that need the API or the session use renderApp from ./app. */
export const render = (ui: ReactElement, options?: RenderOptions) =>
  renderPlain(ui, { wrapper: UiProvider, ...options });
