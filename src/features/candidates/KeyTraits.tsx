import { Stack, Text, Title } from '@mantine/core';
import { useCatalog, type Identification } from '@/api';
import { genusOf, KEY_TRAITS, stepOfTrait } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { RowButton } from '@/ui';

/** For each genus that is still possible: its key traits, what was answered and what is missing. */
export function KeyTraits({ identification }: { identification: Identification }) {
  const { t } = useTranslation(['candidates', 'results']);
  const catalog = useCatalog();
  const labels = useLabels();
  const { goTo } = useSession();
  const { answers, candidates, stillPossibleDangers } = identification;
  const possible = [...candidates, ...stillPossibleDangers].map(({ speciesId }) =>
    genusOf(catalog.species(speciesId)?.latin ?? ''),
  );
  return [...new Set(possible)].map((genus) => {
    const traits = (KEY_TRAITS[genus] ?? []).filter((trait) => catalog.answerStep(stepOfTrait(trait)));
    if (traits.length === 0) return null;
    return (
      <Stack component="section" key={genus} gap="xs">
        <Title order={2}>{t('keyTraits.title', { genus })}</Title>
        <Text>{t('keyTraits.text')}</Text>
        {traits.map((trait) => {
          const stepId = stepOfTrait(trait);
          const answer = answers[stepId];
          const name = t(`results:trait.${trait}`);
          const step = labels.stepName(stepId);
          const value = answer === undefined ? t('keyTraits.missing') : labels.choice(stepId, answer);
          return (
            <RowButton
              key={trait}
              label={name}
              description={step === name ? value : t('keyTraits.of', { step, value })}
              onClick={() => {
                goTo(stepId, { returnTo: 'candidates' });
              }}
            />
          );
        })}
      </Stack>
    );
  });
}
