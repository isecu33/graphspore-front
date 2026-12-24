import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { detectLanguage } from './language';
import { resources } from './resources';

void i18next.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: 'en',
  defaultNS: 'common',
  // React already escapes what it shows.
  interpolation: { escapeValue: false },
});

export default i18next;
export { detectLanguage, isLanguage } from './language';
export { LANGUAGES, type AppLanguage } from './resources';
export { convertLengths, type LengthUnit } from './units';
export { Trans, useTranslation } from 'react-i18next';
