import type { Danger } from '@/api';

const POISONOUS: readonly Danger[] = ['deadly', 'poison'];
/** The only levels shown in red. */
export const isPoisonous = (danger: Danger | undefined): boolean => danger !== undefined && POISONOUS.includes(danger);
