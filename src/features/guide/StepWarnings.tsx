import { Alert, Button, Stack } from '@mantine/core';
import type { Preview } from '@/api';
import { WarningNote } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import type { Warnings } from './useWarnings';

function PreviewNotes({ warnings, explanation }: Preview) {
  const { t } = useTranslation('guide');
  const labels = useLabels();
  return (
    <>
      {warnings.map(({ id, severity, title, text, source }) => (
        <WarningNote key={id} severity={severity} title={labels.text(title)} source={source}>
          {labels.text(text)}
        </WarningNote>
      ))}
      {explanation && (
        <WarningNote
          severity={explanation.severity}
          title={explanation.severity === 'danger' ? t('preview.danger') : undefined}
          source={explanation.source}
        >
          {labels.text(explanation.text)}
        </WarningNote>
      )}
    </>
  );
}

/** Everything there is to say about the picked choice. */
export function StepWarnings({ preview, isEmpty, isError, retry }: Warnings) {
  const { t } = useTranslation(['guide', 'common']);
  if (isError)
    return (
      <Alert color="danger" variant="light">
        <Stack gap="sm" align="start">
          {t('preview.error')}
          <Button size="sm" onClick={retry}>
            {t('common:retry')}
          </Button>
        </Stack>
      </Alert>
    );
  return preview && !isEmpty ? <PreviewNotes {...preview} /> : null;
}
