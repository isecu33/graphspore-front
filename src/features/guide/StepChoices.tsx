import type { ReactNode } from 'react';
import type { AnswerStep, Choice } from '@/api';
import { CompareButton } from '@/features/compare';
import { MediaView, useHasMedia } from '@/features/media';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ChoiceCard, ChoiceGroup } from '@/ui';

interface StepChoicesProps {
  found: AnswerStep;
  choices: readonly Choice[];
  picked: string | null;
  onPick: (choice: string) => void;
  /** Opens the comparison at one choice. Left out when there is nothing to compare. */
  onCompare?: (choice: string) => void;
  /** Shown right under the picked choice. */
  detail: ReactNode;
}

export function StepChoices({ found, choices, picked, onPick, onCompare, detail }: StepChoicesProps) {
  const { t } = useTranslation('guide');
  const labels = useLabels();
  const hasMedia = useHasMedia();
  const detailOf = (choice: string) => (choice === picked ? detail : undefined);
  return (
    <ChoiceGroup label={t('question')} value={picked} onChange={onPick}>
      {choices.map(({ id, hint, mediaKey, lookAt, swatch }) => (
        <ChoiceCard
          key={id}
          value={id}
          label={labels.choice(found.stepId, id)}
          description={hint && labels.text(hint)}
          media={hasMedia(mediaKey) && <MediaView mediaKey={mediaKey} lookAt={lookAt} variant="thumb" markModel />}
          swatch={swatch}
          action={
            onCompare && (
              <CompareButton
                choice={labels.choice(found.stepId, id)}
                onClick={() => {
                  onCompare(id);
                }}
              />
            )
          }
          detail={detailOf(id)}
        />
      ))}
      {found.kind === 'test' && (
        <ChoiceCard value="none" label={labels.choice(found.stepId, 'none')} detail={detailOf('none')} />
      )}
      <ChoiceCard
        value="unsure"
        label={labels.choice(found.stepId, 'unsure')}
        description={t('unsureHint')}
        detail={detailOf('unsure')}
      />
    </ChoiceGroup>
  );
}
