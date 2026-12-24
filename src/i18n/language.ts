import { LANGUAGES, type AppLanguage } from './resources';

const FALLBACK: AppLanguage = 'en';

export const isLanguage = (value: unknown): value is AppLanguage => LANGUAGES.some((language) => language === value);

/** The first language of the phone that the app has. */
export function detectLanguage(preferred: readonly string[] = navigator.languages): AppLanguage {
  return preferred.map((tag) => tag.slice(0, 2).toLowerCase()).find(isLanguage) ?? FALLBACK;
}
