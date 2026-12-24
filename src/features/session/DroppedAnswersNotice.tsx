import { Alert } from '@mantine/core';
import { useState } from 'react';
import { useCatalog } from '@/api';
import { useTranslation } from '@/i18n';
import { useSession } from './context';

/** Says which answers a later change left without effect, until the person closes it. */
export function DroppedAnswersNotice() {
  const { t } = useTranslation();
  const catalog = useCatalog();
  const { droppedAnswers, isUpdating, error } = useSession();
  const [closedFor, setClosedFor] = useState('');
  const dropped = droppedAnswers.join();
  // Once every answer counts again, the next time is news, also when it is about the same steps.
  if (!dropped && closedFor && !isUpdating && !error) setClosedFor('');
  if (!dropped || dropped === closedFor) return null;
  return (
    <Alert
      role="status"
      title={t('dropped.title')}
      withCloseButton
      closeButtonLabel={t('dropped.close')}
      onClose={() => {
        setClosedFor(dropped);
      }}
      mb="md"
    >
      {t('dropped.text', { steps: droppedAnswers.map((id) => catalog.answerStep(id)?.step.name ?? id).join(', ') })}
    </Alert>
  );
}
