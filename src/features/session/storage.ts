import type { Answers, Catalog } from '@/api';
import { isLanguage } from '@/i18n';
import {
  defaultSettings,
  freshSession,
  type Cursor,
  type Mushroom,
  type PreviousMushroom,
  type SessionState,
  type Settings,
  type VisitedStep,
} from './state';

export const STORAGE_KEY = 'graphspore.session';
/** Raise it when the saved shape changes. Older sessions then keep their settings only. */
export const STORAGE_VERSION = 1;

type Unknown = Record<string, unknown>;
const isRecord = (value: unknown): value is Unknown =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string';
const oneOf = <Value extends string>(value: unknown, values: readonly Value[], fallback: Value): Value =>
  values.find((known) => known === value) ?? fallback;

function parseSettings(value: unknown): Settings {
  const fallback = defaultSettings();
  if (!isRecord(value)) return fallback;
  return {
    language: isLanguage(value.language) ? value.language : fallback.language,
    region: isText(value.region) ? value.region : fallback.region,
    units: oneOf(value.units, ['cm', 'in'], fallback.units),
    latinFirst: value.latinFirst === true,
    noKnife: value.noKnife === true,
    noOvernight: value.noOvernight === true,
    askEverything: value.askEverything === true,
    media: oneOf(value.media, ['auto', 'photo', '3d'], fallback.media),
  };
}

function parseVisited(value: unknown): VisitedStep | null {
  if (!isRecord(value) || !isText(value.id)) return null;
  return value.kind === 'action' || value.kind === 'answer' ? { kind: value.kind, id: value.id } : null;
}

function parseCursor(value: unknown): Cursor {
  if (!isRecord(value)) return { kind: 'start' };
  if (value.kind === 'next') return { kind: 'next', from: null, after: parseVisited(value.after) };
  const visited = parseVisited(value);
  if (!visited) return { kind: 'start' };
  return {
    ...visited,
    returnTo: value.returnTo === 'graph' || value.returnTo === 'candidates' ? value.returnTo : null,
  };
}

const parseAnswers = (value: unknown): Answers =>
  isRecord(value)
    ? Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => isText(entry[1])))
    : {};

const parseMushroom = (value: Unknown): Mushroom => ({
  answers: parseAnswers(value.answers),
  drafts: parseAnswers(value.drafts),
  doneActions: Array.isArray(value.doneActions) ? value.doneActions.filter(isText) : [],
  history: Array.isArray(value.history) ? value.history.flatMap((step) => parseVisited(step) ?? []) : [],
  cursor: parseCursor(value.cursor),
  atHome: value.atHome === true,
});
function parsePrevious(value: unknown): PreviousMushroom | null {
  if (!isRecord(value)) return null;
  return {
    ...parseMushroom(value),
    region: isText(value.region) ? value.region : 'any',
    tab: oneOf(value.tab, ['guide', 'graph', 'candidates'], 'guide'),
  };
}

export function parseSession(raw: string | null): SessionState {
  let value: unknown;
  try {
    value = JSON.parse(raw ?? 'null');
  } catch {
    return freshSession();
  }
  if (!isRecord(value)) return freshSession();
  const settings = parseSettings(value.settings);
  if (value.version !== STORAGE_VERSION) return freshSession(settings);
  return { ...parseMushroom(value), settings, previous: parsePrevious(value.previous) };
}

export function loadSession(): SessionState {
  try {
    return parseSession(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Storage can be blocked. The app works without it.
    return freshSession();
  }
}

export function saveSession(state: SessionState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, ...state }));
  } catch {
    // Full or blocked storage only costs the saved copy.
  }
}

/** Way out when the saved answers themselves break the app. The settings go too. */
export function clearSavedSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was saved then.
  }
}

/** Drops what the current content does not know, for example a question that a new version removed. */
export function pruneSession(state: SessionState, catalog: Catalog): SessionState {
  const knownStep = ({ kind, id }: VisitedStep) =>
    kind === 'action' ? !!catalog.action(id) : !!catalog.answerStep(id);
  const validAnswer = ([stepId, choice]: [string, string]) => {
    const found = catalog.answerStep(stepId);
    if (!found) return false;
    if (choice === 'unsure' || (found.kind === 'test' && choice === 'none')) return true;
    return found.step.choices.some(({ id }) => id === choice);
  };
  const { cursor, settings } = state;
  return {
    ...state,
    answers: Object.fromEntries(Object.entries(state.answers).filter(validAnswer)),
    drafts: Object.fromEntries(Object.entries(state.drafts).filter(validAnswer)),
    doneActions: state.doneActions.filter((id) => catalog.action(id)),
    history: state.history.filter(knownStep),
    cursor:
      (cursor.kind === 'action' || cursor.kind === 'answer') && !knownStep(cursor)
        ? { kind: 'next', from: null, after: null }
        : cursor,
    settings: catalog.content.regions.some(({ id }) => id === settings.region)
      ? settings
      : { ...settings, region: 'any' },
  };
}
