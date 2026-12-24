/** What people look for by name, and the step that settles it. The name is in the texts, under `trait`. */
const TRAITS = {
  volva: { stepId: 'base', isVital: true },
  ring: { stepId: 'ring', isVital: false },
  patches: { stepId: 'surf', isVital: false },
  gillColour: { stepId: 'gill', isVital: false },
} as const;
export type KeyTrait = keyof typeof TRAITS;

export const stepOfTrait = (trait: KeyTrait): string => TRAITS[trait].stepId;
/** The trait that a step is marked with wherever its answer is shown, if missing it could cost a life. */
export const markedTrait = (stepId: string): KeyTrait | undefined =>
  (Object.keys(TRAITS) as KeyTrait[]).find((trait) => TRAITS[trait].isVital && TRAITS[trait].stepId === stepId);

/** The traits to check together in each genus. Another genus only needs a line here. */
export const KEY_TRAITS: Readonly<Record<string, readonly KeyTrait[]>> = {
  Amanita: ['volva', 'ring', 'patches', 'gillColour'],
};
/** First word of a Latin name. */
export const genusOf = (latin: string): string => latin.split(' ')[0] ?? '';
