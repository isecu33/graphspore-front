import { Text, Title } from '@mantine/core';
import { useTranslation } from '@/i18n';

/** "A is mistaken for B", as the heading of a card. */
export function SimilarTitle({ name, other }: { name: string; other: string }) {
  const { t } = useTranslation('candidates');
  return (
    <Title order={3}>
      {name}{' '}
      <Text component="span" display="block" size="sm" my={2}>
        {t('mixup.mistakenFor')}
      </Text>{' '}
      {other}
    </Title>
  );
}
