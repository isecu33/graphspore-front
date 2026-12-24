import type { Choice } from '@/api';

/** Whether there is something to learn from comparing the choices. The content fills these fields little by little. */
export const canCompare = (choices: readonly Choice[]): boolean =>
  choices.some(
    ({ detail, shades, examplesKey, confusedWith }) =>
      !!detail || shades.length > 0 || !!examplesKey || confusedWith.length > 0,
  );

/** The colours of a choice: its range or, without one, the single colour of its card. */
export const shadesOf = ({ shades, swatch }: Choice): readonly string[] =>
  shades.length > 0 ? shades : swatch ? [swatch] : [];

export interface Difference {
  a: Choice;
  b: Choice;
  text: string;
}
/** How to tell the given choices from each other. The content may explain a pair from one side, or from both. */
export function differencesAmong(choices: readonly Choice[]): Difference[] {
  return choices.flatMap((a) =>
    a.confusedWith.flatMap(({ choice, difference }) => {
      const b = choices.find(({ id }) => id === choice);
      return b ? [{ a, b, text: difference }] : [];
    }),
  );
}

/** What to put side by side first: what was asked for and, to have a pair, what it is mixed up with or the next one. */
export function firstPair(choices: readonly Choice[], wanted: readonly string[]): string[] {
  const known = wanted.filter((id) => choices.some((choice) => choice.id === id));
  if (known.length > 1) return known;
  const first = choices.find(({ id }) => id === known[0]) ?? choices[0];
  if (!first) return [];
  const others = choices.filter(({ id }) => id !== first.id);
  const other = others.find(({ id }) => first.confusedWith.some(({ choice }) => choice === id)) ?? others[0];
  return other ? [first.id, other.id] : [first.id];
}
