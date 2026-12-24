import type { Media, Photo } from '../types';

/** The API may give paths on itself. Here they become full addresses. */
export function withFullUrls(media: Media, apiUrl: string): Media {
  const base = `${apiUrl}/`;
  const full = (url: string) => new URL(url, base).href;
  const photos: Record<string, Photo> = {};
  for (const [id, photo] of Object.entries(media.photos)) {
    photos[id] = { ...photo, url: full(photo.url), thumbUrl: full(photo.thumbUrl) };
  }
  return { ...media, photos };
}

export function photoUrls(media: Media, apiUrl: string): { thumbs: string[]; large: string[] } {
  const photos = Object.values(withFullUrls(media, apiUrl).photos);
  return { thumbs: photos.map(({ thumbUrl }) => thumbUrl), large: photos.map(({ url }) => url) };
}
