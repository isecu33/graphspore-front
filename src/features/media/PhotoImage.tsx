import { Image } from '@mantine/core';
import { useApiLanguage, type Photo } from '@/api';
import { PhotoMissing } from './PhotoMissing';
import { usePhotoUrl } from './usePhotoUrl';

interface PhotoImageProps {
  photo: Photo;
  size: 'thumb' | 'large';
}

/** One photo that fills its frame around the point of interest. */
export function PhotoImage({ photo, size }: PhotoImageProps) {
  const language = useApiLanguage();
  const { url, preview, onError } = usePhotoUrl(photo, size);
  const [x = 0.5, y = 0.5] = photo.focus;
  const position = `${x * 100}% ${y * 100}%`;
  if (!url) return <PhotoMissing />;
  return (
    <Image
      src={url}
      alt={photo.alt[language]}
      loading="lazy"
      radius={0}
      fit="cover"
      style={{
        objectPosition: position,
        ...(preview && { background: `${position} / cover no-repeat url("${preview}")` }),
      }}
      onError={onError}
    />
  );
}
