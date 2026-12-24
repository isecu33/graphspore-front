import { Button, Group, Text } from '@mantine/core';
import { useCatalog } from '@/api';
import { useSpeciesText } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import type { TestOutcome } from './testResults';

/** What one rule-out test said, always with the species it points to, or a button to do it. */
export function TestResultLine({ test: { testId, outcome, pointsTo } }: { test: TestOutcome }) {
  const { t } = useTranslation('candidates');
  const catalog = useCatalog();
  const labels = useLabels();
  const { isPoisonous, withDanger } = useSpeciesText();
  const { goTo } = useSession();
  const test = catalog.test(testId);
  if (!test) return null;
  const openTest = () => {
    goTo(testId, { returnTo: 'candidates' });
  };

  const names = { first: labels.species(test.speciesA), second: labels.species(test.speciesB) };
  if (outcome === 'pending') {
    return (
      <Button fullWidth justify="flex-start" radius="lg" px="md" onClick={openTest}>
        <Text component="span" ta="left">
          {test.stage === 'print'
            ? t('test.atHome', { ...names, test: test.name })
            : t('test.pending', { ...names, test: test.name })}
        </Text>
      </Button>
    );
  }
  const result = () => {
    if (outcome === 'undecided' || pointsTo === null) return t('test.undecided');
    const name = withDanger(pointsTo);
    if (outcome === 'weakClue') return t('test.weakClue', { name });
    return isPoisonous(pointsTo) ? t('test.pointsToDanger', { name }) : t('test.pointsTo', { name });
  };
  return (
    <div>
      <Text size="sm" c="dimmed">
        {test.name}
      </Text>
      <Text fw={500} c={isPoisonous(pointsTo) ? 'danger' : undefined}>
        {result()}
      </Text>
      <Group mt="xs">
        <Button size="sm" onClick={openTest} aria-label={t('test.repeatNamed', { test: test.name })}>
          {t('test.repeat')}
        </Button>
      </Group>
    </div>
  );
}
