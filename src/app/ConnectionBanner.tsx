import { Alert, Button, Stack } from '@mantine/core';
import { ApiError, useContent } from '@/api';
import { NextTimeHint } from '@/features/offline';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Above any screen when the last answers could not be checked or the chosen language could not be loaded. */
export function ConnectionBanner() {
  const { t } = useTranslation();
  const session = useSession();
  // Fails here only for a language that was chosen later: without any content there is no screen.
  const content = useContent();
  const error = session.error ?? content.error;
  if (!error) return null;
  const retry = () => {
    if (session.error) session.retry();
    if (content.error) void content.refetch();
  };
  return (
    <Alert
      color="danger"
      variant="light"
      title={session.error ? t('connection.bannerTitle') : t('connection.title')}
      mb="md"
    >
      <Stack gap="sm" align="start">
        {t(`connection.${error instanceof ApiError ? error.kind : 'server'}`)} {t('connection.noDecision')}
        <NextTimeHint />
        <Button size="sm" onClick={retry}>
          {t('retry')}
        </Button>
      </Stack>
    </Alert>
  );
}
