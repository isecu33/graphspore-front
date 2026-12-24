import type { Identification, Lookalike, MixupMatch } from '@/api';

/** One result with both species it tells apart. */
export type TestOutcome = Pick<Lookalike, 'testId' | 'outcome' | 'pointsTo'>;

/** Every test that matters for the candidates, once each. */
export function allTests({ mixups, lookalikes }: Identification): TestOutcome[] {
  const tests = [...mixups.flatMap((mixup) => mixup.tests), ...lookalikes];
  return [...new Map(tests.map((test) => [test.testId, test])).values()];
}

/** Mix-ups shown without asking, besides the ones that match an answer or a result. */
const SHOWN_MIXUPS = 3;

/** Splits the mix-ups in the ones to show and the ones to fold. One that matches is never folded. */
export function splitMixups(mixups: readonly MixupMatch[], isPoisonous: (speciesId: string | null) => boolean) {
  const matches = ({ stop, tests }: MixupMatch) =>
    stop.length > 0 || tests.some(({ pointsTo }) => isPoisonous(pointsTo));
  // The API sorts them by danger, and that order stays within each part.
  const matching = mixups.filter(matches);
  const others = mixups.filter((mixup) => !matches(mixup));
  const free = Math.max(0, SHOWN_MIXUPS - matching.length);
  return { shown: [...matching, ...others.slice(0, free)], folded: others.slice(free) };
}
