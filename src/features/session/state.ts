import type { Answers, StepRef } from '@/api';
import { detectLanguage, type AppLanguage, type LengthUnit } from '@/i18n';

/** `auto` leaves the choice between photo and model to each screen. */
export type MediaPreference = 'auto' | 'photo' | '3d';
export interface Settings {
  language: AppLanguage;
  region: string;
  units: LengthUnit;
  latinFirst: boolean;
  noKnife: boolean;
  noOvernight: boolean;
  askEverything: boolean;
  media: MediaPreference;
}

/** Screens that open a step to look at it again, and get the person back after it. */
export type ReturnTo = 'graph' | 'candidates';
/** The main screens. */
export type Tab = 'guide' | ReturnTo;
export interface VisitedStep {
  kind: 'action' | 'answer';
  id: string;
}
/** A place in the guide. Question and test ids are step ids, so tests start with "t:". */
export type Step =
  | { kind: 'start' }
  | { kind: 'action' | 'question' | 'test'; id: string; stage: StepRef['stage'] }
  | { kind: 'end'; stage: StepRef['stage'] };

/**
 * `next` goes on after a step: to the one that follows it in the person's own path, and at the end of the path to
 * the one that the API gives. `from` is the step it left, which stays on screen until the API answers.
 */
export type Cursor =
  | { kind: 'start' }
  | { kind: 'next'; from: Step | null; after: VisitedStep | null }
  | (VisitedStep & { returnTo: ReturnTo | null });

/** Everything about one mushroom. Starting with another one replaces all of it. */
export interface Mushroom {
  answers: Answers;
  /** Choices picked but not saved yet, by step id. */
  drafts: Answers;
  doneActions: string[];
  /** Every step in the order it was first done. */
  history: VisitedStep[];
  cursor: Cursor;
  /** The person can leave a spore print overnight. Until then the API asks for nothing that needs one. */
  atHome: boolean;
}
/** The mushroom before this one, with what it takes to go back to where the person left it. */
export interface PreviousMushroom extends Mushroom {
  region: string;
  tab: Tab;
}
export interface SessionState extends Mushroom {
  settings: Settings;
  previous: PreviousMushroom | null;
}

export const defaultSettings = (): Settings => ({
  language: detectLanguage(),
  region: 'any',
  units: 'cm',
  latinFirst: false,
  noKnife: false,
  noOvernight: false,
  askEverything: false,
  media: 'auto',
});
const NEXT_STEP: Cursor = { kind: 'next', from: null, after: null };
const freshMushroom = (cursor: Cursor): Mushroom => ({
  answers: {},
  drafts: {},
  doneActions: [],
  history: [],
  cursor,
  atHome: false,
});
export const freshSession = (settings: Settings = defaultSettings()): SessionState => ({
  ...freshMushroom({ kind: 'start' }),
  settings,
  previous: null,
});

/** Whether there is anything to lose. */
export const hasProgress = ({ answers, drafts, doneActions }: Mushroom): boolean =>
  doneActions.length + Object.keys(answers).length + Object.keys(drafts).length > 0;

/** The current mushroom takes the place of the previous one, unless nothing was done with it yet. */
function keepPrevious(state: SessionState, tab: Tab): PreviousMushroom | null {
  if (!hasProgress(state)) return state.previous;
  const { answers, drafts, doneActions, history, cursor, atHome, settings } = state;
  return { answers, drafts, doneActions, history, cursor, atHome, region: settings.region, tab };
}

export const sameStep = (a: VisitedStep, b: VisitedStep) => a.kind === b.kind && a.id === b.id;

/** The step as something to come back to. The start and the end are not. */
export function asVisited(step: Step | null): VisitedStep | null {
  if (!step || step.kind === 'start' || step.kind === 'end') return null;
  return { kind: step.kind === 'action' ? 'action' : 'answer', id: step.id };
}

const remember = (history: VisitedStep[], step: VisitedStep) =>
  history.some((visited) => sameStep(visited, step)) ? history : [...history, step];

export type SessionEvent =
  | { type: 'picked'; stepId: string; choice: string }
  | { type: 'answered'; stepId: string; choice: string; returnTo: ReturnTo | null; from: Step | null }
  | { type: 'actionDone'; actionId: string; from: Step | null }
  /** The person left a step that another screen opened, without saving. */
  | { type: 'discarded'; stepId: string }
  | { type: 'moved'; cursor: Cursor }
  | { type: 'leftReturn' }
  | { type: 'settingsChanged'; settings: Partial<Settings>; shown: Step | null }
  | { type: 'atHomeChanged'; atHome: boolean; shown: Step | null }
  /** `tab` is the screen the person leaves. Going back to the mushroom opens it again. */
  | ({ type: 'practiceStarted'; tab: Tab; region: string } & Pick<Mushroom, 'answers' | 'doneActions' | 'history'>)
  | { type: 'restarted'; tab: Tab }
  | { type: 'restored'; tab: Tab };

/** A step opened from another screen goes back there, so it does not decide what comes next in the guide. */
const goOn = ({ cursor }: SessionState, done: VisitedStep, from: Step | null): Cursor => ({
  kind: 'next',
  from,
  after: 'returnTo' in cursor && cursor.returnTo ? null : done,
});
/** What the API asks next can change, but the open step is never taken away from the person. */
function keepOpenStep({ cursor }: SessionState, shown: Step | null): Cursor {
  const open = cursor.kind === 'next' ? asVisited(shown) : null;
  return open ? { ...open, returnTo: null } : cursor;
}
const without = (answers: Answers, stepId: string): Answers =>
  Object.fromEntries(Object.entries(answers).filter(([id]) => id !== stepId));

export function sessionReducer(state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case 'picked':
      return { ...state, drafts: { ...state.drafts, [event.stepId]: event.choice } };
    case 'answered': {
      const step: VisitedStep = { kind: 'answer', id: event.stepId };
      return {
        ...state,
        answers: { ...state.answers, [event.stepId]: event.choice },
        drafts: without(state.drafts, event.stepId),
        history: remember(state.history, step),
        cursor: event.returnTo ? { kind: 'next', from: event.from, after: null } : goOn(state, step, event.from),
      };
    }
    case 'actionDone': {
      const step: VisitedStep = { kind: 'action', id: event.actionId };
      return {
        ...state,
        doneActions: state.doneActions.includes(event.actionId)
          ? state.doneActions
          : [...state.doneActions, event.actionId],
        history: remember(state.history, step),
        cursor: goOn(state, step, event.from),
      };
    }
    case 'discarded':
      return {
        ...state,
        drafts: without(state.drafts, event.stepId),
        cursor: NEXT_STEP,
      };
    case 'moved':
      return { ...state, cursor: event.cursor };
    case 'leftReturn':
      return 'returnTo' in state.cursor ? { ...state, cursor: { ...state.cursor, returnTo: null } } : state;
    case 'settingsChanged':
      return {
        ...state,
        settings: { ...state.settings, ...event.settings },
        cursor: keepOpenStep(state, event.shown),
      };
    case 'atHomeChanged':
      return { ...state, atHome: event.atHome, cursor: keepOpenStep(state, event.shown) };
    case 'practiceStarted':
      return {
        ...freshMushroom(NEXT_STEP),
        answers: event.answers,
        doneActions: event.doneActions,
        history: event.history,
        settings: { ...state.settings, region: event.region },
        previous: keepPrevious(state, event.tab),
      };
    case 'restarted':
      return {
        ...freshMushroom(NEXT_STEP),
        settings: state.settings,
        previous: keepPrevious(state, event.tab),
      };
    case 'restored': {
      if (!state.previous) return state;
      const { region, tab: _tab, ...mushroom } = state.previous;
      return {
        ...mushroom,
        // From the start screen the person wants to see the mushroom, not the start screen again.
        cursor: mushroom.cursor.kind === 'start' ? NEXT_STEP : mushroom.cursor,
        settings: { ...state.settings, region },
        // Changing places loses neither of the two.
        previous: hasProgress(state) ? keepPrevious(state, event.tab) : null,
      };
    }
  }
}
