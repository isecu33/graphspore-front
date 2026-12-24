import { Alert, Button, Stack } from '@mantine/core';
import { useState } from 'react';
import { useOffline } from '@/api';
import { useTranslation } from '@/i18n';

/** Asks first: in the forest it cannot be downloaded again. */
export function RemoveDownload() {
  const { t } = useTranslation('offline');
  const { remove } = useOffline();
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <Button
        onClick={() => {
          setAsking(true);
        }}
      >
        {t('remove')}
      </Button>
    );
  return (
    <Alert title={t('remove')}>
      <Stack gap="sm">
        {t('removeQuestion')}
        <Button
          variant="filled"
          onClick={() => {
            setAsking(false);
          }}
        >
          {t('keep')}
        </Button>
        <Button onClick={() => void remove()}>{t('removeConfirm')}</Button>
      </Stack>
    </Alert>
  );
}
