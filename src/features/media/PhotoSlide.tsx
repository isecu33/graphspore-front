import type { Photo } from '@/api';
import { MediaFrame } from '@/ui';
import { PhotoButton } from './PhotoButton';
import { PhotoCaption } from './PhotoCaption';

export function PhotoSlide({ photo, onEnlarge }: { photo: Photo; onEnlarge: () => void }) {
  return (
    <MediaFrame variant="plain" caption={<PhotoCaption photo={photo} withLinks={false} />}>
      <PhotoButton photo={photo} size="large" onClick={onEnlarge} />
    </MediaFrame>
  );
}
