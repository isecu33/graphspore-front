import { expect, it } from 'vitest';
import type { OfflineManifest } from '../types';
import { PACK_FORMAT, type PackRecord } from './packStore';
import { initialState, isReady, offlineReducer, offlineStatus, type OfflineEvent } from './state';

const bytes = { data: 10, thumbs: 20, photos: 30 };
const record: PackRecord = {
  format: PACK_FORMAT,
  version: 'one',
  apiUrl: 'http://api.test',
  savedAt: '2026-12-24T10:00:00.000Z',
  withLarge: false,
  bytes,
};
const offer = (version: string): OfflineManifest => ({
  version,
  engineUrl: '',
  packUrl: '',
  contentUrls: { es: '', en: '' },
  mediaUrl: '',
  bytes,
});
const opened = (saved: PackRecord | null, extra: object = {}): OfflineEvent => ({
  type: 'opened',
  record: saved,
  photos: { saved: 0, wanted: 0 },
  isBroken: false,
  isPersisted: false,
  ...extra,
});
const after = (...events: OfflineEvent[]) => events.reduce(offlineReducer, initialState(true));
const statusAfter = (...events: OfflineEvent[]) => offlineStatus(after(...events));

it('says what can be done when nothing is saved', () => {
  expect(offlineStatus(initialState(false))).toBe('unsupported');
  expect(statusAfter()).toBe('checking');
  expect(statusAfter(opened(null))).toBe('checking');
  expect(statusAfter(opened(null), { type: 'offered', offer: offer('one') })).toBe('absent');
  expect(statusAfter(opened(null), { type: 'offerFailed', error: 'offline' })).toBe('unreachable');
  expect(statusAfter(opened(null), { type: 'offerFailed', error: 'request' })).toBe('unavailable');
});

it('is ready with the data, before the photos', () => {
  const started = after(opened(null), { type: 'started', withLarge: true });
  expect(offlineStatus(started)).toBe('downloading');
  expect(isReady(started)).toBe(false);
  const saved = offlineReducer(started, { type: 'dataSaved', record });
  expect(offlineStatus(saved)).toBe('downloading');
  expect(isReady(saved)).toBe(true);
  const cut = offlineReducer(saved, { type: 'stopped', problem: 'connection', photos: { saved: 1, wanted: 3 } });
  expect(offlineStatus(cut)).toBe('stopped');
  expect(isReady(cut)).toBe(true);
  expect(cut.withLarge).toBe(true);
});

it('tells incomplete, outdated and broken guides apart', () => {
  expect(statusAfter(opened(record))).toBe('ready');
  expect(statusAfter(opened(record, { photos: { saved: 1, wanted: 2 } }))).toBe('incomplete');
  expect(statusAfter(opened(record), { type: 'offered', offer: offer('two') })).toBe('outdated');
  expect(statusAfter(opened(record), { type: 'broke' })).toBe('broken');
  expect(isReady(after(opened(record), { type: 'broke' }))).toBe(false);
});

it('keeps the saved guide when its server cannot be asked', () => {
  expect(statusAfter(opened(record), { type: 'offerFailed', error: 'offline' })).toBe('ready');
});

it('ignores progress that arrives after a cancel, and forgets everything after a removal', () => {
  const cancelled = after(
    opened(record),
    { type: 'started', withLarge: false },
    { type: 'stopped', problem: null, photos: { saved: 0, wanted: 0 } },
  );
  expect(offlineReducer(cancelled, { type: 'progressed', done: 1, total: 2 }).job).toBeNull();
  expect(statusAfter(opened(record), { type: 'offered', offer: offer('one') }, { type: 'removed' })).toBe('absent');
});
