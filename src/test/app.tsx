import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { CatalogProvider, createCatalog, createQueryClient } from '@/api';
import { SessionProvider, SettingsProvider, useSession, type Session, type Settings } from '@/features/session';
import '@/i18n';
import { content } from './fixtures/content';
import { UiProvider } from './render';

export interface AppTestOptions {
  /** Saved answers to start from. Without them the session is on the start screen. */
  answers?: Record<string, string>;
  doneActions?: string[];
  settings?: Partial<Settings>;
  /** Where the person is: the step that the API gives next, unless a step id is given. */
  at?: 'start' | 'next' | (string & {});
  path?: string;
}

const catalog = createCatalog(content);

function savedSession({ answers = {}, doneActions = [], settings, at }: AppTestOptions): string {
  const started = at !== undefined || Object.keys(answers).length > 0;
  const cursor =
    at === 'start' || !started
      ? { kind: 'start' }
      : !at || at === 'next'
        ? { kind: 'next' }
        : { kind: 'answer', id: at };
  return JSON.stringify({
    version: 1,
    answers,
    doneActions,
    history: [
      ...doneActions.map((id) => ({ kind: 'action', id })),
      ...Object.keys(answers).map((id) => ({ kind: 'answer', id })),
    ],
    cursor,
    settings,
  });
}

/**
 * Renders a feature with everything around it that the app gives: theme, texts, content, session, router and the
 * fake API. `session()` and `path()` read the current state.
 */
export function renderApp(ui: ReactNode, options: AppTestOptions = {}) {
  localStorage.setItem('graphspore.session', savedSession(options));
  let session: Session | undefined;
  let path = '';
  function Probe() {
    session = useSession();
    path = useLocation().pathname;
    return null;
  }
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { ...queryClient.getDefaultOptions().queries, retryDelay: 0 } });
  const view = render(
    <UiProvider>
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <CatalogProvider value={catalog}>
            <MemoryRouter initialEntries={[options.path ?? '/']}>
              <SessionProvider>
                <Probe />
                {ui}
              </SessionProvider>
            </MemoryRouter>
          </CatalogProvider>
        </SettingsProvider>
      </QueryClientProvider>
    </UiProvider>,
  );
  return {
    ...view,
    session: (): Session => {
      if (!session) throw new Error('Nothing rendered yet');
      return session;
    },
    path: () => path,
  };
}
