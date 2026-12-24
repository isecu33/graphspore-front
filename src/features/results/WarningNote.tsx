import { Alert } from '@mantine/core';
import type { ReactNode } from 'react';
import type { Warning } from '@/api';
import { useTranslation } from '@/i18n';
import { LinkList } from '@/ui';

const siteName = (url: string) => new URL(url).hostname.replace(/^www\./, '');

interface WarningNoteProps extends Pick<Warning, 'severity' | 'source'> {
  /** Without it only the colour says that a note is about danger, so every dangerous one needs a title. */
  title?: string;
  children: ReactNode;
}

/** What to know about one answer, and where it comes from. */
export function WarningNote({ severity, title, source, children }: WarningNoteProps) {
  const { t } = useTranslation();
  return (
    <Alert title={title} {...(severity === 'danger' && { color: 'danger', variant: 'light' })}>
      {children}
      <LinkList mt="xs" label={t('source')} links={[{ title: siteName(source), url: source }]} />
    </Alert>
  );
}
