import { Alert, Button } from '@mantine/core';
import { clearSavedSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { AppFrame, ScreenLayout } from '@/ui';

const reload = () => {
  window.location.assign('/');
};

/** Works without the API and without the session, since either may be what failed. */
export function CrashScreen() {
  const { t } = useTranslation();
  return (
    <AppFrame>
      <ScreenLayout
        title={t('crash.title')}
        actions={
          <Button variant="filled" onClick={reload}>
            {t('crash.reload')}
          </Button>
        }
      >
        <p>{t('crash.text')}</p>
        <Alert color="danger" variant="light">
          {t('connection.noDecision')}
        </Alert>
        <Alert color="danger" variant="light" title={t('emergency.open')}>
          {t('emergency.text')}
        </Alert>
        <Button
          onClick={() => {
            clearSavedSession();
            reload();
          }}
        >
          {t('crash.startOver')}
        </Button>
      </ScreenLayout>
    </AppFrame>
  );
}
