import { Alert, Text } from '@mantine/core';
import { isTestStep, testStepId, type RuleOutTest } from '@/api';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Which species a test tells apart, and which one of the tests it is. */
export function TestIntro({ test }: { test: RuleOutTest }) {
  const { t } = useTranslation('guide');
  const labels = useLabels();
  const { path, testProgress } = useSession();
  const tests = path.filter(({ id }) => isTestStep(id));
  const index = tests.findIndex(({ id }) => id === testStepId(test.id));
  const number = (index < 0 ? tests.length : index) + 1;
  const max = testProgress?.max ?? 0;
  return (
    <>
      <Text c="dimmed">
        {t('test.compares', { first: labels.speciesShort(test.speciesA), second: labels.speciesShort(test.speciesB) })}
      </Text>
      {max > 1 && number <= max && (
        <Text size="sm" c="dimmed">
          {t('test.progress', { number, max })}.{number > 1 && ` ${t('test.repeats')}`}
        </Text>
      )}
      {test.weak && <Alert role="note">{t('test.weak')}</Alert>}
    </>
  );
}
