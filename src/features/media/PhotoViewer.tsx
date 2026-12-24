import { ActionIcon, Group, Stack, Text } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { useState } from 'react';
import { useApiLanguage, type Photo } from '@/api';
import { NeedsConnection } from '@/features/offline';
import { useTranslation } from '@/i18n';
import { Sheet, ZoomView } from '@/ui';
import { PhotoCaption } from './PhotoCaption';
import { PhotoMissing } from './PhotoMissing';
import { usePhotoUrl } from './usePhotoUrl';

const PICTURE_HEIGHT = '64dvh';
const ICON_SIZE = 22;

interface PhotoViewerProps {
  photos: readonly Photo[];
  /** The photo to show. Null closes the viewer. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

/** One photo as large as the phone allows, with zoom, its author and licence, and the way to the others. */
export function PhotoViewer({ photos, index, onIndexChange }: PhotoViewerProps) {
  const { t } = useTranslation(['media', 'common']);
  const language = useApiLanguage();
  // Keeps the photo while the sheet slides away.
  const [last, setLast] = useState(0);
  if (index !== null && index !== last) setLast(index);
  const position = index ?? last;
  const photo = photos[position];
  const { url, onError } = usePhotoUrl(photo, 'large');
  if (!photo) return null;
  return (
    <Sheet
      fullHeight
      opened={index !== null}
      onClose={() => {
        onIndexChange(null);
      }}
      title={t('position', { number: position + 1, total: photos.length })}
      closeLabel={t('common:close')}
    >
      <Stack gap="sm">
        {url ? (
          <ZoomView
            key={photo.id}
            src={url}
            alt={photo.alt[language]}
            height={PICTURE_HEIGHT}
            zoomInLabel={t('zoomIn')}
            zoomOutLabel={t('zoomOut')}
            onImageError={onError}
          />
        ) : (
          <PhotoMissing />
        )}
        <Group wrap="nowrap" justify="space-between" gap="sm">
          {photos.length > 1 && (
            <ActionIcon
              aria-label={t('previous')}
              disabled={position === 0}
              onClick={() => {
                onIndexChange(position - 1);
              }}
            >
              <IconChevronLeft size={ICON_SIZE} aria-hidden />
            </ActionIcon>
          )}
          <Text size="sm" flex={1}>
            <PhotoCaption photo={photo} withLinks />
          </Text>
          {photos.length > 1 && (
            <ActionIcon
              aria-label={t('next')}
              disabled={position === photos.length - 1}
              onClick={() => {
                onIndexChange(position + 1);
              }}
            >
              <IconChevronRight size={ICON_SIZE} aria-hidden />
            </ActionIcon>
          )}
        </Group>
        <NeedsConnection />
      </Stack>
    </Sheet>
  );
}
