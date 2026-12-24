import { Stack, Text } from '@mantine/core';
import { Fragment } from 'react';
import type { Photo } from '@/api';
import { NeedsConnection } from '@/features/offline';
import { PhotoCredit } from './PhotoCredit';

/** Photos by species, each with links to its page and licence. */
export function PhotoCreditList({ photos }: { photos: readonly Photo[] }) {
  const byTaxon = new Map<string, Photo[]>();
  for (const photo of photos) byTaxon.set(photo.taxon, [...(byTaxon.get(photo.taxon) ?? []), photo]);
  const taxa = [...byTaxon].sort(([a], [b]) => a.localeCompare(b));
  return (
    <Stack>
      <NeedsConnection />
      {taxa.map(([taxon, taxonPhotos]) => (
        <div key={taxon}>
          <Text fs="italic">{taxon}</Text>
          <Text size="sm" c="dimmed">
            {taxonPhotos.map((photo, index) => (
              <Fragment key={photo.id}>
                {index > 0 && '; '}
                <PhotoCredit photo={photo} />
              </Fragment>
            ))}
          </Text>
        </div>
      ))}
    </Stack>
  );
}
