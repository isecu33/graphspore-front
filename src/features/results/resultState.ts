import type { Identification } from '@/api';

/** The API gives no candidates before this many answers. */
const MIN_ANSWERS = 3;

/** `none` means that nothing the app knows fits the answers, `tooFew` that it is too early to say. */
export type ResultState = 'some' | 'none' | 'tooFew';
export function resultState({ candidates, answeredCount, next }: Identification): ResultState {
  if (candidates.length > 0) return 'some';
  return answeredCount < MIN_ANSWERS && next.kind !== 'end' ? 'tooFew' : 'none';
}
