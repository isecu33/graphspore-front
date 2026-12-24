import { Box, SimpleGrid, Text } from '@mantine/core';
import { MediaView, useHasMedia } from '@/features/media';

const PICTURE_HEIGHT = 130;

/** Pictures of similar species side by side. Shows nothing unless each has one, because one alone compares nothing. */
export function SpeciesPair({ items }: { items: readonly { mediaKey: string; name: string }[] }) {
  const hasMedia = useHasMedia();
  if (!items.every(({ mediaKey }) => hasMedia(mediaKey))) return null;
  return (
    <SimpleGrid cols={2} spacing="sm">
      {items.map(({ mediaKey, name }) => (
        <div key={mediaKey}>
          <Box h={PICTURE_HEIGHT} mb="xs" bdrs="md" style={{ overflow: 'hidden' }}>
            <MediaView mediaKey={mediaKey} variant="thumb" />
          </Box>
          <Text size="sm">{name}</Text>
        </div>
      ))}
    </SimpleGrid>
  );
}
