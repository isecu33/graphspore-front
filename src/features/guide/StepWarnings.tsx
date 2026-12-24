import { Alert, Button, Stack } from '@mantine/core';
import type { ReactNode } from 'react';
import type { Preview, Warning } from '@/api';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { LinkList } from '@/ui';
import type { Warnings } from './useWarnings';

const siteName = (url: string) => new URL(url).hostname.replace(/^www\./, '');

interface NoteProps extends Pick<Warning, 'severity' | 'source'> {
  title?: string;
  children: ReactNode;
}
function Note({ severity, title, source, children }: NoteProps) {
  const { t } = useTranslation(['guide', 'common']);
  return (
    <Alert title={title} {...(severity === 'danger' && { color: 'danger', variant: 'light' })}>
      {children}
      <LinkList mt="xs" label={t('common:source')} links={[{ title: siteName(source), url: source }]} />
    </Alert>
  );
}

function PreviewNotes({ warnings, explanation }: Preview) {
  const labels = useLabels();
  return (
    <>
      {warnings.map(({ id, severity, title, text, source }) => (
        <Note key={id} severity={severity} title={labels.text(title)} source={source}>
          {labels.text(text)}
        </Note>
      ))}
      {explanation && (
        <Note severity={explanation.severity} source={explanation.source}>
          {labels.text(explanation.text)}
        </Note>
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
