import { Alert, Button, Stack } from '@mantine/core';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { startNewVersion, useAppUpdate } from './appUpdate';

/** Only on the start screen: in the middle of a mushroom nobody has to think about versions. */
export function AppUpdateNotice() {
  const { t } = useTranslation();
  const isThere = useAppUpdate();
  const { currentStep } = useSession();
  if (!isThere || currentStep?.kind !== 'start') return null;
  return (
    <Alert title={t('appUpdate.title')} mb="md">
      <Stack gap="sm" align="start">
        {t('appUpdate.text')}
        <Button onClick={startNewVersion}>{t('appUpdate.start')}</Button>
      </Stack>
    </Alert>
  );
}
