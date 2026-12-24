import { Text, type TextProps } from '@mantine/core';
import { useTranslation } from '@/i18n';
import { useIsOnline } from './useIsOnline';

/** Beside links to other sites. Shows nothing while there is a connection. */
export function NeedsConnection(props: TextProps) {
  const { t } = useTranslation('offline');
  return useIsOnline() ? null : (
    <Text size="sm" c="dimmed" {...props}>
      {t('needsConnection')}
    </Text>
  );
}
