import { Alert, Skeleton, Stack, Text, VisuallyHidden } from '@mantine/core';
import { useCatalog, type Identification } from '@/api';
import { EmergencyButton } from '@/features/emergency';
import { ContinueButton, resultState, UpdatingArea } from '@/features/results';
import { RestartButton, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';
import { CandidateCard } from './CandidateCard';
import { CopySummary } from './CopySummary';
import { DangerousMixups } from './DangerousMixups';
import { FoldedList } from './FoldedList';
import { GeneralAdvice } from './GeneralAdvice';
import { HomeCheck } from './HomeCheck';
import { KeyTraits } from './KeyTraits';
import { LookalikeCard } from './LookalikeCard';
import { PossibleMistakes } from './PossibleMistakes';

const LOADING_HEIGHT = 320;
/** Its steps take a night at home. They confirm a result and are never what is missing in it. */
const HOME_STAGE = 'print';

function useTitle(identification: Identification | undefined): string {
  const { t } = useTranslation(['candidates', 'common']);
  if (!identification) return t('common:nav.candidates');
  const state = resultState(identification);
  return state === 'some' ? t('title', { count: identification.candidates.length }) : t(`empty.${state}.title`);
}

function Results({ identification }: { identification: Identification }) {
  const { t } = useTranslation(['candidates', 'common']);
  const { candidates, lookalikes, warnings, next, laterSteps } = identification;
  const isFieldDone = next.kind === 'end' || next.stage === HOME_STAGE;
  const state = resultState(identification);
  const otherPairs = lookalikes.filter(({ dangerous }) => !dangerous);
  return (
    <>
      {state === 'some' ? (
        <Stack component="section">
          <VisuallyHidden component="h2">{t('common:nav.candidates')}</VisuallyHidden>
          {!isFieldDone && <Text>{t('unfinished')}</Text>}
          {candidates.length > 1 && <Text>{t('order')}</Text>}
          {candidates.map((candidate, index) => (
            <CandidateCard key={candidate.speciesId} candidate={candidate} defaultOpened={index === 0} />
          ))}
        </Stack>
      ) : (
        <Text>{t(`empty.${state}.text`)}</Text>
      )}
      {isFieldDone && <HomeCheck laterSteps={laterSteps} />}
      <KeyTraits identification={identification} />
      <DangerousMixups identification={identification} />
      <PossibleMistakes warnings={warnings} />
      {otherPairs.length > 0 && (
        <FoldedList label={t('otherSimilar', { count: otherPairs.length })}>
          {otherPairs.map((lookalike) => (
            <LookalikeCard key={lookalike.testId} lookalike={lookalike} />
          ))}
        </FoldedList>
      )}
    </>
  );
}

/** What the answers lead to: candidates, never an identification. */
export function CandidatesScreen() {
  const { t } = useTranslation(['candidates', 'common']);
  const { identification, isFinished, isUpdating, error } = useSession();
  const { species } = useCatalog().content;
  const title = useTitle(identification);
  return (
    <ScreenLayout title={title} actions={isFinished ? undefined : <ContinueButton />}>
      <Alert color="danger" variant="filled" title={t('doNotEat.title')}>
        {t('doNotEat.text', { count: species.length })}
      </Alert>
      {!identification && !error && <Skeleton height={LOADING_HEIGHT} role="status" aria-label={t('common:loading')} />}
      {identification && (
        <UpdatingArea updating={isUpdating}>
          <Results identification={identification} />
        </UpdatingArea>
      )}
      <GeneralAdvice />
      <Stack component="section" gap="sm">
        {identification && <CopySummary />}
        <EmergencyButton fullWidth />
        <RestartButton fullWidth />
      </Stack>
      <Text size="sm" c="dimmed">
        {t('about')}
      </Text>
    </ScreenLayout>
  );
}
