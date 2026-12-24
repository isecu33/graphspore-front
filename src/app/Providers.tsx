import { MantineProvider } from '@mantine/core';
import { QueryClientProvider } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { createQueryClient, OfflineProvider } from '@/api';
import { SettingsProvider } from '@/features/session';
import { cssVariablesResolver, Sheet, theme } from '@/ui';
import { ErrorBoundary } from './ErrorBoundary';

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  return (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} defaultColorScheme="auto">
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <OfflineProvider>
            <SettingsProvider>
              <Sheet.Stack>{children}</Sheet.Stack>
            </SettingsProvider>
          </OfflineProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </MantineProvider>
  );
}
