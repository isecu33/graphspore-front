import { Box, Stack } from '@mantine/core';
import { useState } from 'react';
import { useMedia } from '@/api';
import { MediaView } from './MediaView';
import { PhotoButton } from './PhotoButton';
import { PhotoViewer } from './PhotoViewer';
import { examplesOf } from './photos';

interface PhotoExamplesProps {
  mediaKey: string;
  examplesKey: string | null;
  lookAt: string | null;
}

/** Every example of one key from top to bottom, to stand beside the examples of another. Each one opens larger. */
export function PhotoExamples({ mediaKey, examplesKey, lookAt }: PhotoExamplesProps) {
  const { data } = useMedia();
  const photos = examplesOf(data, { mediaKey, examplesKey, lookAt });
  const [enlarged, setEnlarged] = useState<number | null>(null);
  if (photos.length === 0)
    return (
      <Box bdrs="md" style={{ aspectRatio: 1, overflow: 'hidden' }}>
        <MediaView mediaKey={mediaKey} variant="thumb" markModel />
      </Box>
    );
  return (
    <Stack gap="xs">
      {photos.map((photo, index) => (
        <Box key={photo.id} bdrs="md" style={{ aspectRatio: 1, overflow: 'hidden' }}>
          <PhotoButton
            photo={photo}
            size="thumb"
            onClick={() => {
              setEnlarged(index);
            }}
          />
        </Box>
      ))}
      <PhotoViewer photos={photos} index={enlarged} onIndexChange={setEnlarged} />
    </Stack>
  );
}
