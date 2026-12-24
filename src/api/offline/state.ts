/** What the phone knows about the downloaded guide, and how each event changes it. No storage and no requests here. */
import type { ApiErrorKind } from '../errors';
import type { OfflineManifest } from '../types';
import type { PackRecord } from './packStore';

/** `connection`: it was cut. `server`: it answered that it cannot. `space`: the phone is full. */
export type DownloadProblem = 'connection' | 'server' | 'space';

export interface OfflineState {
  supported: boolean;
  /** The saved guide was looked for. */
  isOpen: boolean;
  /** The guide that is saved whole. Its photos can still be missing. */
  record: PackRecord | null;
  /** Something of the saved guide is lost or does not work, so the network answers. */
  isBroken: boolean;
  photos: { saved: number; wanted: number };
  /** What the server has now. */
  offer: OfflineManifest | null;
  offerError: ApiErrorKind | null;
  /** Bytes, estimated from the number of photos. */
  job: { done: number; total: number } | null;
  problem: DownloadProblem | null;
  /** Large photos too, in the last download that was asked for. */
  withLarge: boolean;
  /** The browser promised not to delete it to make room. */
  isPersisted: boolean;
  /** An update is saved and waits until the open mushroom is finished. */
  isWaiting: boolean;
}

export type OfflineEvent =
  | {
      type: 'opened';
      record: PackRecord | null;
      photos: OfflineState['photos'];
      isBroken: boolean;
      isPersisted: boolean;
    }
  | { type: 'offered'; offer: OfflineManifest }
  | { type: 'offerFailed'; error: ApiErrorKind }
  | { type: 'started'; withLarge: boolean }
  | { type: 'persisted'; isPersisted: boolean }
  | { type: 'progressed'; done: number; total: number }
  | { type: 'dataSaved'; record: PackRecord }
  | { type: 'finished'; photos: OfflineState['photos'] }
  /** Without a problem the person cancelled it. */
  | { type: 'stopped'; problem: DownloadProblem | null; photos: OfflineState['photos'] }
  | { type: 'broke' }
  | { type: 'waited' }
  | { type: 'adopted' }
  | { type: 'removed' };

const NO_PHOTOS = { saved: 0, wanted: 0 };

export const initialState = (supported: boolean): OfflineState => ({
  supported,
  isOpen: !supported,
  record: null,
  isBroken: false,
  photos: NO_PHOTOS,
  offer: null,
  offerError: null,
  job: null,
  problem: null,
  withLarge: false,
  isPersisted: false,
  isWaiting: false,
});

export function offlineReducer(state: OfflineState, event: OfflineEvent): OfflineState {
  switch (event.type) {
    case 'opened': {
      const { type: _, ...found } = event;
      return { ...state, ...found, isOpen: true, withLarge: event.record?.withLarge ?? false };
    }
    case 'offered':
      return { ...state, offer: event.offer, offerError: null };
    case 'offerFailed':
      return { ...state, offerError: event.error };
    case 'started':
      return { ...state, job: { done: 0, total: 0 }, problem: null, withLarge: event.withLarge };
    case 'persisted':
      return { ...state, isPersisted: event.isPersisted };
    case 'progressed':
      return state.job ? { ...state, job: { done: event.done, total: event.total } } : state;
    case 'dataSaved':
      return { ...state, record: event.record, isBroken: false };
    case 'finished':
      return { ...state, job: null, photos: event.photos };
    case 'stopped':
      return { ...state, job: null, problem: event.problem, photos: event.photos };
    case 'broke':
      return { ...state, isBroken: true };
    case 'waited':
      return { ...state, isWaiting: true };
    case 'adopted':
      return { ...state, isWaiting: false };
    case 'removed':
      return { ...initialState(state.supported), isOpen: true, offer: state.offer, offerError: state.offerError };
  }
}

export type OfflineStatus =
  | 'unsupported'
  | 'checking'
  /** Nothing is saved and the server cannot be asked. */
  | 'unreachable'
  /** The API has no guide to download. */
  | 'unavailable'
  | 'absent'
  | 'downloading'
  | 'stopped'
  | 'broken'
  | 'outdated'
  | 'incomplete'
  | 'ready';

export function offlineStatus(state: OfflineState): OfflineStatus {
  const { record, offer, offerError, photos } = state;
  if (!state.supported) return 'unsupported';
  if (!state.isOpen) return 'checking';
  if (state.job) return 'downloading';
  if (state.problem) return 'stopped';
  if (record) {
    if (state.isBroken) return 'broken';
    if (offer && offer.version !== record.version) return 'outdated';
    return photos.saved < photos.wanted ? 'incomplete' : 'ready';
  }
  if (offer) return 'absent';
  if (!offerError) return 'checking';
  return offerError === 'offline' ? 'unreachable' : 'unavailable';
}
/** The guide answers without a connection. */
export const isReady = ({ record, isBroken }: OfflineState): boolean => record !== null && !isBroken;
