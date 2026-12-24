import { hasModel } from '@/lib/models3d';
import { useMedia, type Media, type Photo } from '@/api';
import { useSettings, type MediaPreference } from '@/features/session';

export type MediaMode = Exclude<MediaPreference, 'auto'>;
const NO_PHOTOS: readonly Photo[] = [];

/** Photos of one key, the ones from the wanted angle first. */
export function photosOf(media: Media | undefined, mediaKey: string, lookAt?: string | null): readonly Photo[] {
  const photos = media?.keys[mediaKey]?.flatMap((id) => media.photos[id] ?? []) ?? NO_PHOTOS;
  if (!lookAt) return photos;
  return [...photos.filter(({ angle }) => angle === lookAt), ...photos.filter(({ angle }) => angle !== lookAt)];
}

/** Photos of the key with many examples or, when there are none yet, the ordinary ones. */
export function examplesOf(
  media: Media | undefined,
  { mediaKey, examplesKey, lookAt }: { mediaKey: string; examplesKey?: string | null; lookAt?: string | null },
): readonly Photo[] {
  const examples = examplesKey ? photosOf(media, examplesKey) : NO_PHOTOS;
  return examples.length > 0 ? examples : photosOf(media, mediaKey, lookAt);
}

/** Which kinds of picture there are for a key. */
export function useMediaKinds(): (mediaKey: string, examplesKey?: string | null) => { photo: boolean; model: boolean } {
  const { data } = useMedia();
  return (mediaKey, examplesKey) => ({
    photo: examplesOf(data, { mediaKey, examplesKey }).length > 0,
    model: hasModel(mediaKey),
  });
}

/** Tells whether there is anything to show for a key: `hasMedia('base/sac')`. */
export function useHasMedia(): (mediaKey: string) => boolean {
  const kindsOf = useMediaKinds();
  return (mediaKey) => {
    const { photo, model } = kindsOf(mediaKey);
    return photo || model;
  };
}

/** The person's choice between photos and models, or the one that suits the screen while they have not chosen. */
export function useMediaMode(defaultMode: MediaMode = 'photo'): MediaMode {
  const { media } = useSettings();
  return media === 'auto' ? defaultMode : media;
}
