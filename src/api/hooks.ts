import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { call } from './client';
import { apiUrl } from './config';
import { useApiLanguage } from './context';
import type { Media, Photo, SessionInput } from './types';

/** Content and photos only change with a new version of the API. */
const LONG = Infinity;

export function useContent() {
  const lang = useApiLanguage();
  return useQuery({
    queryKey: ['content', lang],
    queryFn: ({ signal }) =>
      call((api, s) => api.GET('/v1/content', { params: { query: { lang } }, signal: s }), signal),
    staleTime: LONG,
    gcTime: LONG,
    placeholderData: keepPreviousData,
  });
}

/** The API may give paths on itself. Here they become full addresses. */
function withFullUrls(media: Media): Media {
  const base = `${apiUrl()}/`;
  const full = (url: string) => new URL(url, base).href;
  const photos: Record<string, Photo> = {};
  for (const [id, photo] of Object.entries(media.photos)) {
    photos[id] = { ...photo, url: full(photo.url), thumbUrl: full(photo.thumbUrl) };
  }
  return { ...media, photos };
}

export function useMedia() {
  return useQuery({
    queryKey: ['media'],
    queryFn: async ({ signal }) => withFullUrls(await call((api, s) => api.GET('/v1/media', { signal: s }), signal)),
    staleTime: LONG,
    gcTime: LONG,
  });
}

/**
 * Next step, candidates and warnings for the answers so far. While new answers are checked, `data` is still the
 * previous result and `isPlaceholderData` is true. After an error there is no data: old results never pass as new.
 */
export function useIdentify(session: SessionInput) {
  const lang = useApiLanguage();
  return useQuery({
    queryKey: ['identify', lang, session],
    queryFn: ({ signal }) =>
      call((api, s) => api.POST('/v1/identify', { params: { query: { lang } }, body: session, signal: s }), signal),
    staleTime: LONG,
    placeholderData: keepPreviousData,
  });
}

/** Warnings for a choice before it is saved. Does nothing while `choice` is null. */
export function usePreview(session: SessionInput, stepId: string, choice: string | null) {
  const lang = useApiLanguage();
  return useQuery({
    queryKey: ['preview', lang, session, stepId, choice],
    queryFn:
      choice === null
        ? skipToken
        : ({ signal }) =>
            call(
              (api, s) =>
                api.POST('/v1/identify/preview', {
                  params: { query: { lang } },
                  body: { ...session, stepId, choice },
                  signal: s,
                }),
              signal,
            ),
    staleTime: LONG,
    // No previous data here: a warning about another choice would be wrong.
  });
}

export function useGraph(session: SessionInput) {
  return useQuery({
    queryKey: ['graph', session],
    queryFn: ({ signal }) => call((api, s) => api.POST('/v1/identify/graph', { body: session, signal: s }), signal),
    staleTime: LONG,
    placeholderData: keepPreviousData,
  });
}
