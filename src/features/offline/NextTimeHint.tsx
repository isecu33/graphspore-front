import { Text } from '@mantine/core';
import { useOffline } from '@/api';
import { useTranslation } from '@/i18n';

/** For somebody without a connection who has nothing saved: how to avoid it the next time. */
export function NextTimeHint() {
  const { t } = useTranslation('offline');
  const { state } = useOffline();
  return state.supported && !state.record ? <Text>{t('nextTime')}</Text> : null;
}
