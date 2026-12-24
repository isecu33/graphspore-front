import { useState } from 'react';
import type { Deviation } from '@/api';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { Sheet } from '@/ui';
import { DeviationDetails } from './DeviationDetails';

export interface OpenDeviation {
  stepId: string;
  deviation: Deviation;
}

/** Sheet about one dashed branch. */
export function DeviationDrawer({ open, onClose }: { open: OpenDeviation | null; onClose: () => void }) {
  const { t } = useTranslation(['graph', 'common']);
  const labels = useLabels();
  // Keeps the last branch while the sheet slides away.
  const [last, setLast] = useState(open);
  if (open && open !== last) setLast(open);
  const shown = open ?? last;
  return (
    <Sheet
      opened={open !== null}
      onClose={onClose}
      title={shown && t('whatIf', { answer: labels.choice(shown.stepId, shown.deviation.choice) })}
      closeLabel={t('common:close')}
    >
      {shown && <DeviationDetails {...shown} onClose={onClose} />}
    </Sheet>
  );
}
