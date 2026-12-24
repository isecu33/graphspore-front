import { Box } from '@mantine/core';
import { MediaView } from '@/features/media';
import type { AnswerMedia } from './useAnswerMedia';

/** Small picture or colour of an answer. Fills its parent. */
export function AnswerPicture({ media }: { media: AnswerMedia }) {
  if (media.kind === 'swatch') return <Box component="span" display="block" h="100%" bg={media.colour} />;
  return <MediaView mediaKey={media.mediaKey} lookAt={media.lookAt} variant="thumb" />;
}
