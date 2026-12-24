import { createContext, use, type Dispatch } from 'react';
import type { Answers, Identification, Practice, SessionInput } from '@/api';
import type { ReturnTo, SessionEvent, SessionState, Settings, Step, Tab, VisitedStep } from './state';

export const StoreContext = createContext<{ state: SessionState; dispatch: Dispatch<SessionEvent> } | null>(null);
export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useSettings needs <SettingsProvider>');
  return store;
}
export const useSettings = (): Settings => useStore().state.settings;

export interface OpenOptions {
  /** Screen to go back to once the step is done. */
  returnTo?: ReturnTo;
}
export interface Session {
  /** The answers that count, by step id. */
  answers: Answers;
  /** Choices picked but not saved yet, by step id. They stay when the person leaves the step. */
  drafts: Answers;
  doneActions: readonly string[];
  /** Steps done so far that still apply, in order. */
  path: readonly VisitedStep[];
  settings: Settings;
  /** The person said that they are back home with this mushroom. */
  atHome: boolean;
  /** Something was answered or done with this mushroom. */
  hasProgress: boolean;
  /** The mushroom before this one can be opened again. */
  hasPrevious: boolean;
  /** Set for a moment after a mushroom was replaced, to offer the way back. Another value for each time. */
  undoOffer: number | null;
  /** The step to show. Null only while the first one loads. */
  currentStep: Step | null;
  /** Set when the current step was opened from another screen, which comes back after it. */
  returnTo: ReturnTo | null;
  /** Body for usePreview and useGraph. */
  input: SessionInput;

  /** Missing while the first result loads and after an error. */
  identification: Identification | undefined;
  /** True when the guide has nothing left to ask, whatever step is open. */
  isFinished: boolean;
  /** Rule-out tests: how many were asked and how many there can be. Missing like `identification`. */
  testProgress: Identification['testProgress'] | undefined;
  /** Steps whose saved answer does not count any more, because of a later change. */
  droppedAnswers: readonly string[];
  /** True while the shown step and results belong to the answers before the last change. */
  isUpdating: boolean;
  error: Error | null;
  retry: () => void;

  /** Leaves the start screen. */
  begin: () => void;
  /** Goes to the first step of another mushroom and keeps the settings. Nothing is asked, because it can be undone. */
  restart: () => void;
  /** Opens the previous mushroom where it was left. The current one, if there is any, takes its place. */
  restorePrevious: () => void;
  dismissUndo: () => void;
  startPractice: (practice: Practice) => void;
  /** Keeps a choice before it is saved. */
  pick: (stepId: string, choice: string) => void;
  /** Saves the answer and goes to the next step, or back to the screen that opened this one. */
  answer: (stepId: string, choice: string, options?: OpenOptions) => void;
  completeAction: (actionId: string) => void;
  /** Opens a question or test by step id. */
  goTo: (stepId: string, options?: OpenOptions) => void;
  goToAction: (actionId: string, options?: OpenOptions) => void;
  /** To the step before, or without saving to the screen that opened this one. */
  back: () => void;
  /** Opens a main screen. */
  openTab: (tab: Tab) => void;
  setAtHome: (atHome: boolean) => void;
  /** Back home: goes on with the steps that need one night. */
  continueAtHome: () => void;
  updateSettings: (settings: Partial<Settings>) => void;
}
export const SessionContext = createContext<Session | null>(null);
export function useSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession needs <SessionProvider>');
  return session;
}
