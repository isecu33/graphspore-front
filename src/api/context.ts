import { createContext, use } from 'react';
import type { Catalog } from './catalog';
import type { Language } from './types';

const LanguageContext = createContext<Language>('es');
/** Language of every request below it. */
export const ApiLanguageProvider = LanguageContext;
export const useApiLanguage = () => use(LanguageContext);

const CatalogContext = createContext<Catalog | null>(null);
export const CatalogProvider = CatalogContext;
/** Content by id. The app only shows screens once it is loaded, so here it is always there. */
export function useCatalog(): Catalog {
  const catalog = use(CatalogContext);
  if (!catalog) throw new Error('useCatalog needs <CatalogProvider>');
  return catalog;
}
