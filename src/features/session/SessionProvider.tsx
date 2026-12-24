import { useMemo, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { isTestStep, testStepId, useCatalog, useIdentify, type Catalog, type SessionInput, type StepRef } from '@/api';
import { SessionContext, useStore, type Session } from './context';
import { practicePath } from './practice';
import { asVisited, hasProgress, sameStep, type Cursor, type Step, type Tab, type VisitedStep } from './state';
import { pruneSession } from './storage';

const TAB_PATHS: Record<Tab, string> = { guide: '/guide', graph: '/graph', candidates: '/candidates' };

const TABS = Object.keys(TAB_PATHS) as Tab[];
const tabOf = (path: string): Tab => TABS.find((tab) => TAB_PATHS[tab] === path) ?? 'guide';

const NO_STEPS: readonly string[] = [];

function stepFromRef({ kind, id, stage }: StepRef): Step {
  if (kind === 'end' || id === null) return { kind: 'end', stage };
  return { kind, id: kind === 'test' ? testStepId(id) : id, stage };
}
function stepFromVisited({ kind, id }: VisitedStep, catalog: Catalog): Step | null {
  if (kind === 'action') {
    const action = catalog.action(id);
    return action ? { kind: 'action', id, stage: action.stage } : null;
  }
  const found = catalog.answerStep(id);
  return found ? { kind: found.kind, id, stage: found.step.stage } : null;
}

/** Joins what is saved with what the API says about it, and moves the person through the guide. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const { state: saved, dispatch } = useStore();
  const catalog = useCatalog();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [undoOffer, setUndoOffer] = useState<number | null>(null);
  const state = useMemo(() => pruneSession(saved, catalog), [saved, catalog]);
  const { answers, drafts, doneActions, history, cursor, settings, atHome, previous } = state;
  const isStarted = hasProgress(state);
  const { region, noKnife, noOvernight, askEverything } = settings;

  const input = useMemo<SessionInput>(
    () => ({ answers, doneActions, settings: { region, noKnife, noOvernight, askEverything, atHome } }),
    [answers, doneActions, region, noKnife, noOvernight, askEverything, atHome],
  );
  const { data, isPlaceholderData, error, refetch } = useIdentify(input);

  const session = useMemo<Session>(() => {
    const isFresh = !!data && !isPlaceholderData;
    // The API drops answers that no longer apply, such as the gill colour of a mushroom that turned out to have pores.
    const applying = isFresh ? data.answers : answers;
    // A dropped answer can still have a value there: the underside of a shape without a cap follows from the shape.
    const dropped = isFresh ? data.droppedAnswers : NO_STEPS;
    const path = history.filter(({ kind, id }) =>
      kind === 'action' ? doneActions.includes(id) : id in applying && !dropped.includes(id),
    );
    const currentStep = resolveStep();
    const current = asVisited(currentStep);
    const returnTo = 'returnTo' in cursor ? cursor.returnTo : null;

    function resolveStep(): Step | null {
      if (cursor.kind === 'start') return cursor;
      if (cursor.kind !== 'next') return stepFromVisited(cursor, catalog);
      if (!isFresh) return cursor.from;
      const { after } = cursor;
      const index = after ? path.findIndex((step) => sameStep(step, after)) : -1;
      const following = index < 0 ? undefined : path[index + 1];
      return (following && stepFromVisited(following, catalog)) ?? stepFromRef(data.next);
    }
    /** Each step of the guide has the same address. Going there again would only fill the history of the browser. */
    const goToPath = (path: string) => {
      if (path !== pathname) void navigate(path);
    };
    const show = (tab: Tab) => {
      goToPath(TAB_PATHS[tab]);
    };
    const move = (next: Cursor) => {
      dispatch({ type: 'moved', cursor: next });
      if (next.kind === 'start') goToPath('/');
      else show('guide');
    };
    const tab = tabOf(pathname);
    /** The mushroom that is open makes room for another one. */
    const offerUndo = () => {
      if (isStarted) setUndoOffer((offer) => (offer ?? 0) + 1);
    };

    return {
      answers: applying,
      drafts,
      doneActions,
      path,
      settings,
      atHome,
      hasProgress: isStarted,
      hasPrevious: previous !== null,
      undoOffer,
      currentStep,
      returnTo,
      input,
      identification: data,
      isFinished: isFresh && data.next.kind === 'end',
      testProgress: data?.testProgress,
      droppedAnswers: dropped,
      isUpdating: isPlaceholderData || (!data && !error),
      error,
      retry: () => void refetch(),
      begin: () => {
        move({ kind: 'next', from: null, after: null });
      },
      restart: () => {
        dispatch({ type: 'restarted', tab });
        offerUndo();
        show('guide');
      },
      restorePrevious: () => {
        dispatch({ type: 'restored', tab });
        setUndoOffer(null);
        show(previous?.tab ?? 'guide');
      },
      dismissUndo: () => {
        setUndoOffer(null);
      },
      startPractice: (practice) => {
        dispatch({
          type: 'practiceStarted',
          tab,
          region: practice.region,
          answers: practice.answers,
          ...practicePath(practice, catalog),
        });
        offerUndo();
        show('guide');
      },
      pick: (stepId, choice) => {
        dispatch({ type: 'picked', stepId, choice });
      },
      answer: (stepId, choice, options) => {
        dispatch({ type: 'answered', stepId, choice, returnTo: options?.returnTo ?? null, from: currentStep });
        show(options?.returnTo ?? returnTo ?? 'guide');
      },
      completeAction: (actionId) => {
        dispatch({ type: 'actionDone', actionId, from: currentStep });
        show(returnTo ?? 'guide');
      },
      goTo: (stepId, options) => {
        const id = isTestStep(stepId) || catalog.question(stepId) ? stepId : testStepId(stepId);
        move({ kind: 'answer', id, returnTo: options?.returnTo ?? null });
      },
      goToAction: (id, options) => {
        move({ kind: 'action', id, returnTo: options?.returnTo ?? null });
      },
      back: () => {
        if (returnTo && current) {
          dispatch({ type: 'discarded', stepId: current.id });
          show(returnTo);
          return;
        }
        const index = current ? path.findIndex((step) => sameStep(step, current)) : -1;
        const previous = index < 0 ? path.at(-1) : path[index - 1];
        move(previous ? { ...previous, returnTo: null } : { kind: 'start' });
      },
      openTab: (target) => {
        dispatch({ type: 'leftReturn' });
        show(target);
      },
      setAtHome: (value) => {
        dispatch({ type: 'atHomeChanged', atHome: value, shown: isFresh ? currentStep : null });
      },
      continueAtHome: () => {
        dispatch({ type: 'atHomeChanged', atHome: true, shown: null });
        move({ kind: 'next', from: null, after: null });
      },
      updateSettings: (changes) => {
        dispatch({ type: 'settingsChanged', settings: changes, shown: isFresh ? currentStep : null });
      },
    };
  }, [
    answers,
    atHome,
    catalog,
    cursor,
    data,
    dispatch,
    doneActions,
    drafts,
    error,
    history,
    input,
    isPlaceholderData,
    isStarted,
    navigate,
    pathname,
    previous,
    refetch,
    settings,
    undoOffer,
  ]);

  return <SessionContext value={session}>{children}</SessionContext>;
}
