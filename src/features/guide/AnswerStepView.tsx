import { Box, Group, Stack, Text, VisuallyHidden } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { useCatalog, type AnswerStep } from '@/api';
import { canCompare, CompareButton, ComparePanel } from '@/features/compare';
import { MediaModeControl, MediaView, useHasMedia } from '@/features/media';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';
import { GuideActions } from './GuideActions';
import { StepChoices } from './StepChoices';
import { StepHeader } from './StepHeader';
import { StepTip } from './StepTip';
import { StepWarnings } from './StepWarnings';
import { TestIntro } from './TestIntro';
import { useReveal } from './useReveal';
import { useWarnings } from './useWarnings';

/** A question or a rule-out test. */
export function AnswerStepView({ found }: { found: AnswerStep }) {
  const { t } = useTranslation('guide');
  const { stepId, step } = found;
  const labels = useLabels();
  const catalog = useCatalog();
  const hasMedia = useHasMedia();
  const { answers, drafts, pick, answer, isFinished } = useSession();

  const choices = catalog.choices(stepId, answers);
  const saved = drafts[stepId] ?? answers[stepId];
  const isOffered =
    saved === 'unsure' || (saved === 'none' && found.kind === 'test') || choices.some(({ id }) => id === saved);
  const picked = saved !== undefined && isOffered ? saved : null;

  const warnings = useWarnings(stepId, picked);
  const { ref, reveal, revealIfHidden } = useReveal<HTMLDivElement>();
  const hasNotes = !warnings.isEmpty || warnings.isError;
  /** The choice whose notes were brought into view. */
  const revealedFor = useRef<string | null>(null);
  /** The choice the person made on this screen, as opposed to one that was already there. */
  const justPicked = useRef<string | null>(null);
  useEffect(() => {
    if (!hasNotes || !picked || justPicked.current !== picked || revealedFor.current === picked) return;
    revealedFor.current = picked;
    reveal();
  }, [hasNotes, picked, reveal]);

  const onPick = (choice: string) => {
    justPicked.current = choice;
    pick(stepId, choice);
  };
  const comparable = canCompare(choices);
  const [compareAt, setCompareAt] = useState<readonly string[] | null>(null);

  const save = () => {
    if (!picked) return;
    if (hasNotes && revealedFor.current !== picked) {
      revealedFor.current = picked;
      if (revealIfHidden()) return;
    }
    answer(stepId, picked);
  };

  /** The choices show themselves, so they go first and the picture of how to look comes after them. */
  const choicesHavePictures = choices.some(({ mediaKey }) => hasMedia(mediaKey));
  const picture = <MediaView mediaKey={step.howKey} />;
  const isOvernightTest = found.kind === 'test' && step.stage === 'print';
  return (
    <ScreenLayout
      header={
        <StepHeader
          stage={
            isOvernightTest
              ? t('test.overnightStage', { stage: catalog.stageName('test') })
              : catalog.stageName(step.stage)
          }
        />
      }
      title={labels.text(step.title)}
      actions={
        <GuideActions
          onContinue={save}
          disabled={!picked || warnings.isError}
          loading={warnings.isLoading}
          isLast={isFinished && picked === answers[stepId]}
        />
      }
    >
      {found.kind === 'test' && <TestIntro test={found.step} />}
      <Text>{labels.text(step.instructions)}</Text>
      {found.kind === 'question' && found.step.tip && <StepTip tip={found.step.tip} />}
      <Group gap="sm">
        {comparable && (
          <CompareButton
            size="md"
            flex="1 1 auto"
            onClick={() => {
              setCompareAt([]);
            }}
          />
        )}
        <MediaModeControl mediaKeys={[step.howKey, ...choices.map(({ mediaKey }) => mediaKey)]} />
      </Group>
      {!choicesHavePictures && picture}
      <StepChoices
        found={found}
        choices={choices}
        picked={picked}
        onPick={onPick}
        onCompare={
          comparable
            ? (choice) => {
                setCompareAt([choice]);
              }
            : undefined
        }
        detail={
          hasNotes && (
            <Box ref={ref} tabIndex={-1}>
              <Stack gap="sm">
                <StepWarnings {...warnings} />
              </Stack>
            </Box>
          )
        }
      />
      {choicesHavePictures && picture}
      <ComparePanel
        stepId={stepId}
        choices={choices}
        openAt={compareAt}
        picked={picked}
        onChoose={onPick}
        onClose={() => {
          setCompareAt(null);
        }}
      />
      <VisuallyHidden role="status">{warnings.isLoading && t('preview.loading')}</VisuallyHidden>
    </ScreenLayout>
  );
}
