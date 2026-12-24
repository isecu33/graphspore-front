import { UnstyledButton } from '@mantine/core';
import { useApiLanguage, type Photo } from '@/api';
import { useTranslation } from '@/i18n';
import { MediaFrame } from '@/ui';
import { PhotoImage } from './PhotoImage';

interface PhotoButtonProps {
  photo: Photo;
  size: 'thumb' | 'large';
  onClick: () => void;
}

/** A photo that opens larger. Fills its parent. */
export function PhotoButton({ photo, size, onClick }: PhotoButtonProps) {
  const { t } = useTranslation('media');
  const language = useApiLanguage();
  return (
    <UnstyledButton
      aria-label={t('enlarge', { photo: photo.alt[language] })}
      display="block"
      w="100%"
      h="100%"
      onClick={onClick}
    >
      <MediaFrame variant="plain">
        <PhotoImage photo={photo} size={size} />
      </MediaFrame>
    </UnstyledButton>
  );
}
