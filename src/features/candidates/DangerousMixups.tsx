import { Stack, Title } from '@mantine/core';
import type { Identification } from '@/api';
import { useSpeciesText } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { FoldedList } from './FoldedList';
import { LookalikeCard } from './LookalikeCard';
import { MixupCard } from './MixupCard';
import { StillPossible } from './StillPossible';
import { splitMixups } from './testResults';
import { useMixupNames } from './useMixupNames';

/** Everything dangerous that the candidates can be mistaken for. What matches an answer or a result is never folded. */
export function DangerousMixups({ identification }: { identification: Identification }) {
  const { t } = useTranslation('candidates');
  const { isPoisonous } = useSpeciesText();
  const labels = useLabels();
  const namesOf = useMixupNames();
  const { shown, folded } = splitMixups(identification.mixups, isPoisonous);
  const dangerous = identification.lookalikes.filter((lookalike) => lookalike.dangerous);
  const pointed = dangerous.filter(({ pointsTo }) => isPoisonous(pointsTo));
  const others = dangerous.filter(({ pointsTo }) => !isPoisonous(pointsTo));
  const dangers = identification.stillPossibleDangers;
  const foldedCount = folded.length + others.length;
  const foldedNames = new Set([
    ...folded.flatMap(({ mixupId }) => namesOf(mixupId)?.lookalikes ?? []),
    ...others.flatMap(({ speciesA, speciesB }) => [speciesA, speciesB].filter(isPoisonous).map(labels.species)),
  ]);
  if (shown.length + dangerous.length + dangers.length === 0) return null;
  return (
    <Stack component="section">
      <Title order={2}>{t('mixup.title')}</Title>
      <StillPossible dangers={dangers} />
      {pointed.map((lookalike) => (
        <LookalikeCard key={lookalike.testId} lookalike={lookalike} />
      ))}
      {shown.map((match) => (
        <MixupCard key={match.mixupId} match={match} />
      ))}
      {foldedCount > 0 && (
        <FoldedList label={t('mixup.more', { count: foldedCount })} description={[...foldedNames].join(', ')}>
          {folded.map((match) => (
            <MixupCard key={match.mixupId} match={match} />
          ))}
          {others.map((lookalike) => (
            <LookalikeCard key={lookalike.testId} lookalike={lookalike} />
          ))}
        </FoldedList>
      )}
    </Stack>
  );
}
