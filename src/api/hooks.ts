import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';
import { useApiLanguage } from './context';
import { contentKey } from './keys';
import { useOffline } from './offline/context';
import { DeviceEngineError, type Source } from './source';
import type { SessionInput } from './types';

/** Content and photos only change with a new version of the API. */
const LONG = Infinity;

type Ask<Answer> = (source: Source, signal: AbortSignal) => Promise<Answer>;

/** Turns a question into the function of a query, once it is known who answers. */
function useAsk() {
  const lang = useApiLanguage();
  const { source, leaveDevice } = useOffline();
  const ask = <Answer>(question: Ask<Answer>) =>
    source
      ? async ({ signal }: { signal: AbortSignal }) => {
          try {
            return await question(source, signal);
          } catch (error) {
            // Changes the source, and with it the key of this query, which then asks the network.
            if (error instanceof DeviceEngineError) await leaveDevice(lang, signal);
            throw error;
          }
        }
      : skipToken;
  return { lang, source, ask };
}

export function useContent() {
  const { lang, source, ask } = useAsk();
  return useQuery({
    queryKey: contentKey(source, lang),
    queryFn: ask((from, signal) => from.content(lang, signal)),
    staleTime: LONG,
    gcTime: LONG,
    placeholderData: keepPreviousData,
  });
}

export function useMedia() {
  const { source, ask } = useAsk();
  return useQuery({
    queryKey: ['media', source?.id],
    queryFn: ask((from, signal) => from.media(signal)),
    staleTime: LONG,
    gcTime: LONG,
  });
}

/**
 * Next step, candidates and warnings for the answers so far. While new answers are checked, `data` is still the
 * previous result and `isPlaceholderData` is true. After an error there is no data: old results never pass as new.
 */
export function useIdentify(session: SessionInput) {
  const { lang, source, ask } = useAsk();
  return useQuery({
    queryKey: ['identify', source?.id, lang, session],
    queryFn: ask((from, signal) => from.identify(session, lang, signal)),
    staleTime: LONG,
    placeholderData: keepPreviousData,
  });
}

/** Warnings for a choice before it is saved. Does nothing while `choice` is null. */
export function usePreview(session: SessionInput, stepId: string, choice: string | null) {
  const { lang, source, ask } = useAsk();
  return useQuery({
    queryKey: ['preview', source?.id, lang, session, stepId, choice],
    queryFn:
      choice === null ? skipToken : ask((from, signal) => from.preview({ ...session, stepId, choice }, lang, signal)),
    staleTime: LONG,
    // No previous data here: a warning about another choice would be wrong.
  });
}

export function useGraph(session: SessionInput) {
  const { source, ask } = useAsk();
  return useQuery({
    queryKey: ['graph', source?.id, session],
    queryFn: ask((from, signal) => from.graph(session, signal)),
    staleTime: LONG,
    placeholderData: keepPreviousData,
  });
}
