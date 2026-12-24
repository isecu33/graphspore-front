import { Accordion, Alert, Stack, Text, Title } from '@mantine/core';
import type { Warning } from '@/api';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { LinkList } from '@/ui';

function WarningText({ warning: { text, source } }: { warning: Warning }) {
  const { t } = useTranslation(['candidates', 'common']);
  const labels = useLabels();
  return (
    <>
      <Text>{labels.text(text)}</Text>
      <LinkList mt="xs" links={[{ title: t('common:source'), url: source }]} />
    </>
  );
}

/** Warnings about the answers. The dangerous ones are open, of the others only the title shows. */
export function PossibleMistakes({ warnings }: { warnings: readonly Warning[] }) {
  const { t } = useTranslation('candidates');
  const dangers = warnings.filter(({ severity }) => severity === 'danger');
  const others = warnings.filter(({ severity }) => severity !== 'danger');
  if (!warnings.length) return null;
  return (
    <Stack component="section">
      <Title order={2}>{t('mistakes')}</Title>
      {dangers.map((warning) => (
        <Alert key={warning.id} title={warning.title} color="danger" variant="light">
          <WarningText warning={warning} />
        </Alert>
      ))}
      {others.length > 0 && (
        <Accordion multiple>
          {others.map((warning) => (
            <Accordion.Item key={warning.id} value={warning.id}>
              <Accordion.Control>{warning.title}</Accordion.Control>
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
