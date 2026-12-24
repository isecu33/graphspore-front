import { useState } from 'react';
import { useOffline, type Photo } from '@/api';

interface PhotoUrl {
  /** Null when no size of the photo can be had. */
  url: string | null;
  /** Shown until the large one is there: on a phone with the small ones saved, a weak signal takes long. */
  preview: string | undefined;
  onError: () => void;
}

/** The wanted size of a photo or, when that cannot be loaded, the small one, which may be on the phone. */
export function usePhotoUrl(photo: Photo | undefined, size: 'thumb' | 'large'): PhotoUrl {
  const { source } = useOffline();
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  const sizes = photo ? [...(size === 'large' ? [photo.url] : []), photo.thumbUrl] : [];
  const url = sizes.find((candidate) => !failed.has(candidate)) ?? null;
  return {
    url,
    preview: source?.isDevice && url !== photo?.thumbUrl ? photo?.thumbUrl : undefined,
    onError: () => {
      if (url) setFailed(new Set([...failed, url]));
    },
  };
}
