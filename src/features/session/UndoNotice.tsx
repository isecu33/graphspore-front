import { useTranslation } from '@/i18n';
import { Toast } from '@/ui';
import { useSession } from './context';

/** Long enough to read it and to reach the button. Later the start screen still has the way back. */
const VISIBLE_MS = 12_000;

/** After a mushroom was replaced: where it is, and one tap to get it back. */
export function UndoNotice() {
  const { t } = useTranslation();
  const { undoOffer, currentStep, restorePrevious, dismissUndo } = useSession();
  // The start screen has a button of its own for it, and this would cover the emergency button.
  if (undoOffer === null || currentStep?.kind === 'start') return null;
  return (
    <Toast
      key={undoOffer}
      title={t('restart.doneTitle')}
      actionLabel={t('restart.undo')}
      onAction={restorePrevious}
      closeLabel={t('close')}
      onClose={dismissUndo}
      duration={VISIBLE_MS}
    >
      {t('restart.doneText')}
    </Toast>
  );
}
