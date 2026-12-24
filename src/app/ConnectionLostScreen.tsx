import { Alert, Button } from '@mantine/core';
import { ApiError } from '@/api';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';

interface ConnectionLostScreenProps {
  error: Error;
  onRetry: () => void;
  retrying: boolean;
}

export function ConnectionLostScreen({ error, onRetry, retrying }: ConnectionLostScreenProps) {
  const { t } = useTranslation();
  return (
    <ScreenLayout
      title={t('connection.title')}
      actions={
        <Button variant="filled" onClick={onRetry} loading={retrying}>
          {t('retry')}
        </Button>
      }
    >
      <p>{t(`connection.${error instanceof ApiError ? error.kind : 'server'}`)}</p>
      <Alert color="danger" variant="light">
        {t('connection.noDecision')}
      </Alert>
    </ScreenLayout>
  );
}
