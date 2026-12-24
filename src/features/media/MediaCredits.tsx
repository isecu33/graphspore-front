import { Skeleton, Stack, Text } from '@mantine/core';
import { useMedia } from '@/api';
import { useTranslation } from '@/i18n';
import { PhotoCreditList } from './PhotoCreditList';

/** Every photo with its author and licence. */
export function MediaCredits() {
  const { t } = useTranslation('media');
  const { data, isPending } = useMedia();
  if (isPending) return <Skeleton height={200} />;
  return (
    <Stack>
      <Text>{data ? t('credits.text') : t('loadError')}</Text>
      <PhotoCreditList photos={Object.values(data?.photos ?? {})} />
    </Stack>
  );
}
