import { Button } from '@mantine/core';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Back to the step the person was on. */
export function ContinueButton() {
  const { t } = useTranslation('results');
  const { openTab } = useSession();
  return (
    <Button
      variant="filled"
      onClick={() => {
        openTab('guide');
      }}
    >
      {t('continueGuide')}
    </Button>
  );
}
