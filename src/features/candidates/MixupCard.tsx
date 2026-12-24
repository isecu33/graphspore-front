import { Accordion, Badge, List, Paper, Stack, Text } from '@mantine/core';
import { useCatalog, type Mixup, type MixupMatch } from '@/api';
import { SourceLinks } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { SimilarTitle } from './SimilarTitle';
import { SpeciesPair } from './SpeciesPair';
import { TestResultLine } from './TestResultLine';
import { useAnsweredStepName } from './useAnsweredStep';
import { useMixupNames } from './useMixupNames';

const RED: readonly Mixup['danger'][] = ['critical', 'serious'];

/** A known mix-up of the candidates: what matches, every test between its species and how to tell them apart. */
export function MixupCard({ match: { mixupId, stop, tests } }: { match: MixupMatch }) {
  const { t } = useTranslation('candidates');
  const labels = useLabels();
  const mixup = useCatalog().mixup(mixupId);
  const stepName = useAnsweredStepName();
  const names = useMixupNames()(mixupId);
  if (!mixup || !names) return null;
  const name = names.species.join(', ');
  const other = names.lookalikes.join(', ');
  const pictures = [name, other].flatMap((label, index) => {
    const mediaKey = mixup.mediaKeys[index];
    return mediaKey ? [{ mediaKey, name: label }] : [];
  });
  const evidence =
    mixup.evidence === 'not graded'
      ? null
      : t(`evidence.${mixup.evidence === 'danger only' ? 'dangerOnly' : mixup.evidence}`);

  return (
    <Paper component="article" p="md">
      <Stack gap="sm" align="stretch">
        <Badge
          style={{ alignSelf: 'flex-start' }}
          {...(RED.includes(mixup.danger) ? { color: 'danger', variant: 'filled' } : { variant: 'light' })}
        >
          {labels.mixupDanger(mixup.danger)}
        </Badge>
        <SimilarTitle name={name} other={other} />
        {stop.length > 0 && (
          <Text fw={600} c="danger">
            {t('mixup.stop', { steps: stop.map(stepName).join(' · ') })}
          </Text>
        )}
        <Text>{labels.text(mixup.text)}</Text>
        {tests.map((test) => (
          <TestResultLine key={test.testId} test={test} />
        ))}
        <Accordion>
          <Accordion.Item value="difference">
            <Accordion.Control>{t('mixup.howToTell')}</Accordion.Control>
            <Accordion.Panel>
              <Stack gap="sm">
                <SpeciesPair items={pictures} />
                <Text>{labels.text(mixup.difference)}</Text>
                <List type="ordered">
                  {mixup.steps.map((step) => (
                    <List.Item key={step.do}>
                      {labels.text(step.do)}
                      <Text size="sm" c="dimmed">
                        {t('mixup.warningSign', { sign: labels.text(step.warning) })}
                      </Text>
                    </List.Item>
                  ))}
                </List>
                {mixup.needsExpertCheck && (
                  <Text size="sm" fw={600}>
                    {t('mixup.needsExpertCheck')}
                  </Text>
                )}
                {evidence && (
                  <Text size="sm" c="dimmed">
                    {evidence}
                  </Text>
                )}
                <SourceLinks sources={mixup.sources} />
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </Stack>
    </Paper>
  );
}
