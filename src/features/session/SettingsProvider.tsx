import { useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { ApiLanguageProvider } from '@/api';
import i18n from '@/i18n';
import { StoreContext } from './context';
import { sessionReducer } from './state';
import { loadSession, saveSession } from './storage';

/** Holds and saves everything that is kept on the phone. Works before the content is loaded. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, undefined, loadSession);
  const { language } = state.settings;
  useEffect(() => {
    saveSession(state);
  }, [state]);
  useEffect(() => {
    document.documentElement.lang = language;
    void i18n.changeLanguage(language);
  }, [language]);

  const store = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <StoreContext value={store}>
      <ApiLanguageProvider value={language}>{children}</ApiLanguageProvider>
    </StoreContext>
  );
}
