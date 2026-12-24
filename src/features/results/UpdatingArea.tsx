import { Box, LoadingOverlay, Stack, VisuallyHidden } from '@mantine/core';
import type { ReactNode } from 'react';
import { useTranslation } from '@/i18n';

/** Covers results that belong to the answers before the last change, so that nobody takes them for new ones. */
export function UpdatingArea({ updating, children }: { updating: boolean; children: ReactNode }) {
  const { t } = useTranslation('results');
  return (
    <Box pos="relative" aria-busy={updating}>
      <LoadingOverlay visible={updating} />
      <VisuallyHidden role="status">{updating && t('updating')}</VisuallyHidden>
      <Stack gap="lg" inert={updating}>
        {children}
      </Stack>
    </Box>
  );
}
