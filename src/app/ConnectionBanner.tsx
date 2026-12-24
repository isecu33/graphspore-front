import { Alert, Button, Stack } from '@mantine/core';
import { ApiError } from '@/api';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Above any screen when the last answers could not be checked. */
export function ConnectionBanner() {
  const { t } = useTranslation();
  const { error, retry } = useSession();
  if (!error) return null;
  return (
    <Alert color="danger" variant="light" title={t('connection.bannerTitle')} mb="md">
      <Stack gap="sm" align="start">
        {t(`connection.${error instanceof ApiError ? error.kind : 'server'}`)} {t('connection.noDecision')}
        <Button size="sm" onClick={retry}>
          {t('retry')}
        </Button>
      </Stack>
    </Alert>
  );
}
