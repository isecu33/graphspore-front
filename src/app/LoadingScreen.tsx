import { Skeleton } from '@mantine/core';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';

export function LoadingScreen() {
  const { t } = useTranslation();
  return (
    <ScreenLayout role="status" aria-label={t('loading')}>
      <Skeleton height={32} width="80%" />
      <Skeleton height={300} radius="xl" />
      <Skeleton height={20} />
      <Skeleton height={20} width="60%" />
    </ScreenLayout>
  );
}
