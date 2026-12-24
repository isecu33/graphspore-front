import type { Source } from './source';
import type { Language } from './types';

/** Key of the content in the query cache, shared by its hook and by whoever puts it there before a screen asks. */
export const contentKey = (source: Source | null, lang: Language) => ['content', source?.id, lang] as const;
