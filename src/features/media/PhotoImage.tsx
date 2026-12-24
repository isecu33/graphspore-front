import { Center, Image, Text } from '@mantine/core';
import { useState } from 'react';
import { useApiLanguage, type Photo } from '@/api';
import { useTranslation } from '@/i18n';

interface PhotoImageProps {
  photo: Photo;
  size: 'thumb' | 'large';
}

/** One photo that fills its frame around the point of interest. */
export function PhotoImage({ photo, size }: PhotoImageProps) {
  const { t } = useTranslation('media');
  const language = useApiLanguage();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = size === 'thumb' ? photo.thumbUrl : photo.url;
  const [x = 0.5, y = 0.5] = photo.focus;

  if (failedUrl === url) {
    return (
      <Center component="span" p="xs">
        <Text span size="xs" c="dimmed" ta="center">
          {t('photoError')}
        </Text>
      </Center>
    );
  }
  return (
    <Image
      src={url}
      alt={photo.alt[language]}
      loading="lazy"
      radius={0}
      fit="cover"
      style={{ objectPosition: `${x * 100}% ${y * 100}%` }}
      onError={() => {
        setFailedUrl(url);
      }}
    />
  );
}
