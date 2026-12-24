import { Button, Progress, Stack, Text } from '@mantine/core';
import { isReady, useOffline } from '@/api';
import { useTranslation } from '@/i18n';
import { useSizes } from './useSizes';

const PERCENT = 100;

export function DownloadProgress({ done, total }: { done: number; total: number }) {
  const { t } = useTranslation('offline');
  const { size } = useSizes();
  const { state, cancel } = useOffline();
  const amount = t('progress', { done: size(done), total: size(total) });
  return (
    <Stack gap="sm">
      <Text role="status">{isReady(state) ? t('gettingPhotos') : t('gettingGuide')}</Text>
      <div>
        <Progress.Root>
          <Progress.Section
            value={total > 0 ? (done / total) * PERCENT : 0}
            aria-label={t('title')}
            aria-valuetext={amount}
          />
        </Progress.Root>
        <Text size="sm" c="dimmed" mt="xs">
          {amount}
        </Text>
      </div>
      <Button onClick={cancel}>{t('cancel')}</Button>
    </Stack>
  );
}
