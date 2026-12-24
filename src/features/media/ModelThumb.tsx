import { Image, Skeleton } from '@mantine/core';
import { useEffect, useState } from 'react';
import { cachedSnapshot, requestSnapshot } from '@/lib/models3d';

/** Still picture of a model. It has no alt text: the label next to it says what it is. */
export function ModelThumb({ mediaKey }: { mediaKey: string }) {
  const [made, setMade] = useState<{ key: string; url: string | null }>();
  const url = cachedSnapshot(mediaKey) ?? (made?.key === mediaKey ? made.url : undefined);

  useEffect(() => {
    if (cachedSnapshot(mediaKey)) return;
    const abort = new AbortController();
    requestSnapshot(mediaKey, abort.signal)
      .catch(() => null)
      .then((snapshot) => {
        if (!abort.signal.aborted) setMade({ key: mediaKey, url: snapshot });
      });
    return () => {
      abort.abort();
    };
  }, [mediaKey]);

  if (url === undefined) return <Skeleton component="span" radius={0} />;
  // Without its picture the choice still has its words.
  return url ? <Image src={url} alt="" radius={0} fit="contain" /> : null;
}
