import { Accordion, Stack, Text, Title } from '@mantine/core';
import type { Warning } from '@/api';
import { ExternalLinks } from '@/features/offline';
import { WarningNote } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';

function WarningText({ warning: { text, source } }: { warning: Warning }) {
  const { t } = useTranslation(['candidates', 'common']);
  const labels = useLabels();
  return (
    <>
      <Text>{labels.text(text)}</Text>
      <ExternalLinks mt="xs" links={[{ title: t('common:source'), url: source }]} />
    </>
  );
}

/** Warnings about the answers. The dangerous ones are open, of the others only the title shows. */
export function PossibleMistakes({ warnings }: { warnings: readonly Warning[] }) {
  const { t } = useTranslation('candidates');
  const labels = useLabels();
  const dangers = warnings.filter(({ severity }) => severity === 'danger');
  const others = warnings.filter(({ severity }) => severity !== 'danger');
  if (!warnings.length) return null;
  return (
    <Stack component="section">
      <Title order={2}>{t('mistakes')}</Title>
      {dangers.map((warning) => (
        <WarningNote key={warning.id} {...warning} title={labels.text(warning.title)}>
          {labels.text(warning.text)}
        </WarningNote>
      ))}
      {others.length > 0 && (
        <Accordion multiple>
          {others.map((warning) => (
            <Accordion.Item key={warning.id} value={warning.id}>
              <Accordion.Control>{labels.text(warning.title)}</Accordion.Control>
              <Accordion.Panel>
                <WarningText warning={warning} />
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      )}
    </Stack>
  );
}
