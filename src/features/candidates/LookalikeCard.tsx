import { Paper, Stack, Text } from '@mantine/core';
import { useCatalog, type Lookalike } from '@/api';
import { ExternalLinks } from '@/features/offline';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { SimilarTitle } from './SimilarTitle';
import { SpeciesPair } from './SpeciesPair';
import { TestResultLine } from './TestResultLine';

/** Two species that one test tells apart and that no mix-up explains. */
export function LookalikeCard({ lookalike }: { lookalike: Lookalike }) {
  const { t } = useTranslation(['candidates', 'common']);
  const labels = useLabels();
  const test = useCatalog().test(lookalike.testId);
  const [name, other] = [labels.species(lookalike.speciesA), labels.species(lookalike.speciesB)];
  if (!test) return null;
  return (
    <Paper component="article" p="md">
      <Stack gap="sm">
        <SimilarTitle name={name} other={other} />
        <SpeciesPair
          items={[
            { mediaKey: `species/${lookalike.speciesA}`, name },
            { mediaKey: `species/${lookalike.speciesB}`, name: other },
          ]}
        />
        <Text>{labels.text(test.explanation)}</Text>
        <TestResultLine test={lookalike} />
        <ExternalLinks links={[{ title: t('common:source'), url: test.source }]} />
      </Stack>
    </Paper>
  );
}
