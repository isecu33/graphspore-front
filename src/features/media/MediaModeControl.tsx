import { SegmentedControl } from '@mantine/core';
import { useMedia } from '@/api';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { hasModel } from '@/lib/models3d';
import { photosOf, useMediaMode, type MediaMode } from './photos';

interface MediaModeControlProps {
  /** Keys on the screen. The control only appears when they have both photos and models. */
  mediaKeys: readonly string[];
  defaultMode?: MediaMode;
}

/** Lets the person choose photos or 3D models for the whole app. */
export function MediaModeControl({ mediaKeys, defaultMode }: MediaModeControlProps) {
  const { t } = useTranslation('media');
  const { data } = useMedia();
  const { updateSettings } = useSession();
  const mode = useMediaMode(defaultMode);
  if (!mediaKeys.some(hasModel) || !mediaKeys.some((key) => photosOf(data, key).length > 0)) return null;
  return (
    <SegmentedControl<MediaMode>
      aria-label={t('mode.label')}
      value={mode}
      onChange={(media) => {
        updateSettings({ media });
      }}
      data={[
        { value: 'photo', label: t('mode.photo') },
        { value: '3d', label: t('mode.3d') },
      ]}
    />
  );
}
