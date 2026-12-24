import type { Source } from '@/api';
import { useSettings } from '@/features/session';
import { isLanguage, useTranslation } from '@/i18n';
import { LinkList } from '@/ui';

/** Sources in one line. Pages in another language than the app say so. */
export function SourceLinks({ label, sources }: { label?: string; sources: readonly Source[] }) {
  const { t } = useTranslation(['results', 'common']);
  const { language } = useSettings();
  const title = (source: Source) =>
    source.language === language
      ? source.title
      : t('sourceTitle', {
          title: source.title,
          language: t(`sourceLanguage.${isLanguage(source.language) ? source.language : 'other'}`),
        });
  return (
    <LinkList
      label={label ?? t('common:sources')}
      links={sources.map((source) => ({ title: title(source), url: source.url }))}
    />
  );
}
