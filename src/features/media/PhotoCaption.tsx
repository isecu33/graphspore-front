import { Text } from '@mantine/core';
import type { Photo } from '@/api';
import { useTranslation } from '@/i18n';
import { PhotoCredit } from './PhotoCredit';

/** What a photo shows, of which species, and whose it is. */
export function PhotoCaption({ photo, withLinks }: { photo: Photo; withLinks: boolean }) {
  const { t } = useTranslation('media');
  return (
    <>
      {photo.angle && (
        <>
          <Text span inherit fw={600}>
            {t(`angle.${photo.angle}`)}
          </Text>
          {' · '}
        </>
      )}
      <Text span inherit fs="italic">
        {photo.taxon}
      </Text>
      {'. '}
      <PhotoCredit photo={photo} withLinks={withLinks} />
    </>
  );
}
