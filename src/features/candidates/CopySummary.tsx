import { Button, Textarea } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { useExpertSummary } from './useExpertSummary';

/** Copies the summary. Where the browser does not allow it, the text appears to be copied by hand. */
export function CopySummary() {
  const { t } = useTranslation('candidates');
  const summary = useExpertSummary();
  const { isUpdating } = useSession();
  const { copy, copied, error } = useClipboard();
  return (
    <>
      <Button
        fullWidth
        // Until the last answer is checked, the summary would be about the ones before it.
        disabled={isUpdating}
        onClick={() => {
          copy(summary);
        }}
      >
        <span aria-live="polite">{copied ? t('summary.copied') : t('summary.copy')}</span>
      </Button>
      {error && <Textarea label={t('summary.copyByHand')} value={summary} readOnly autosize />}
    </>
  );
}
