import { useDisclosure } from '@mantine/hooks';
import type { Candidate, Deviation, GraphNode } from '@/api';
import { TraitTag } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { DecisionTimeline, type DecisionNodeStatus } from '@/ui';
import { AnswerPicture } from './AnswerPicture';
import { useAnswerMedia } from './useAnswerMedia';
import { useDeviationText } from './useDeviationText';

/** Branches shown before asking for more. They come most serious first. */
const SHOWN = 2;

interface DecisionStepProps {
  node: GraphNode;
  compared: Candidate | undefined;
  onOpenDeviation: (stepId: string, deviation: Deviation) => void;
}

/** One answer with the other answers that would have changed something. */
export function DecisionStep({
  node: { stepId, kind, choice, deviations },
  compared,
  onOpenDeviation,
}: DecisionStepProps) {
  const { t } = useTranslation('graph');
  const labels = useLabels();
  const { goTo } = useSession();
  const mediaOf = useAnswerMedia();
  const describe = useDeviationText();
  const [expanded, { open }] = useDisclosure(false);

  const conflicts = compared?.conflicts.includes(stepId) ?? false;
  const isClear = choice !== 'unsure' && !(kind === 'test' && choice === 'none');
  const status: DecisionNodeStatus = conflicts ? 'conflict' : isClear ? 'default' : 'unknown';
  const media = mediaOf(stepId, choice);

  const relevant = deviations.filter(({ weight }) => weight > 0);
  const shown = expanded ? relevant : relevant.slice(0, SHOWN);
  const hidden = relevant.length - shown.length;

  return (
    <DecisionTimeline.Node
      label={labels.stepName(stepId)}
      tag={<TraitTag stepId={stepId} />}
      value={labels.choice(stepId, choice)}
      note={conflicts && compared ? t('conflictsWith', { name: labels.speciesShort(compared.speciesId) }) : undefined}
      media={media && <AnswerPicture media={media} />}
      status={status}
      onClick={() => {
        goTo(stepId, { returnTo: 'graph' });
      }}
    >
      {shown.map((deviation) => {
        const picture = mediaOf(stepId, deviation.choice);
        return (
          <DecisionTimeline.Branch
            key={deviation.choice}
            label={t('ifItWere', { answer: labels.choice(stepId, deviation.choice) })}
            description={describe(deviation)}
            media={picture && <AnswerPicture media={picture} />}
            danger={deviation.newDangers.length > 0}
            onClick={() => {
              onOpenDeviation(stepId, deviation);
            }}
          />
        );
      })}
      {hidden > 0 && <DecisionTimeline.Branch label={t('moreBranches', { count: hidden })} onClick={open} />}
    </DecisionTimeline.Node>
  );
}
