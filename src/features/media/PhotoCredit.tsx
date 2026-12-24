import { Anchor } from '@mantine/core';
import type { Photo } from '@/api';
import { useTranslation } from '@/i18n';

/** Author and licence, as the licences ask for. Without links it can stand on a picture that is swiped. */
export function PhotoCredit({ photo, withLinks = true }: { photo: Photo; withLinks?: boolean }) {
  const { t } = useTranslation('media');
  const part = (text: string, href: string) =>
    withLinks ? (
      <Anchor href={href} target="_blank" rel="noreferrer" c="inherit">
        {text}
      </Anchor>
    ) : (
      text
    );
  return (
    <>
      {part(photo.author, photo.pageUrl)}
      {', '}
      {part(photo.licence, photo.licenceUrl)}
      {photo.backgroundDarkened && `, ${t('backgroundDarkened')}`}
    </>
  );
}
