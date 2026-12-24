import { expect, it, vi } from 'vitest';
import { OfflineContext, type OfflineState } from '@/api';
import { networkOnlyStore } from '@/api/offline/offlineStore';
import { initialState } from '@/api/offline/state';
import { renderApp } from '@/test/app';
import { act, screen, userEvent } from '@/test/render';
import { ExternalLinks, OfflineCard } from './index';

const bytes = { data: 1_000_000, thumbs: 13_000_000, photos: 39_000_000 };
const offer = { version: 'one', engineUrl: '', packUrl: '', contentUrls: { es: '', en: '' }, mediaUrl: '', bytes };
const record = { format: 1, version: 'one', apiUrl: '', savedAt: '2026-12-24T10:00:00Z', withLarge: false, bytes };

function show(state: Partial<OfflineState>, variant: 'short' | 'full' = 'full') {
  const snapshot = { ...networkOnlyStore.getSnapshot(), state: { ...initialState(true), isOpen: true, ...state } };
  const store = { ...networkOnlyStore, getSnapshot: () => snapshot, download: vi.fn(), remove: vi.fn() };
  renderApp(
    <OfflineContext value={store}>
      <OfflineCard variant={variant} />
    </OfflineContext>,
    { settings: { language: 'en' } },
  );
  return store;
}

it('downloads with the photos that were chosen', async () => {
  const { download } = show({ offer });
  expect(screen.getByRole('radio', { name: /Small ones only/ })).toBeChecked();
  await userEvent.click(screen.getByRole('radio', { name: /Large ones too/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Download' }));
  expect(download).toHaveBeenCalledWith(true);
});

it('offers only the small photos when the phone is full', async () => {
  const { download } = show({ offer, problem: 'space', withLarge: true });
  expect(screen.getByRole('alert')).toHaveTextContent('not enough space');
  await userEvent.click(screen.getByRole('button', { name: 'Take only the small ones' }));
  expect(download).toHaveBeenCalledWith(false);
});

it('asks before it deletes', async () => {
  const { remove } = show({ record, offer });
  expect(screen.getByText('Downloaded on December 24, 2026, 14 MB.')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Delete the download' }));
  expect(remove).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: 'Yes, delete it' }));
  expect(remove).toHaveBeenCalled();
});

it('takes no room on the start screen where it cannot work', () => {
  show({ supported: false }, 'short');
  expect(screen.queryByText('Take it to the forest')).not.toBeInTheDocument();
});

it('says that links need a connection', () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
  renderApp(<ExternalLinks links={[{ title: 'Site', url: 'https://site.test' }]} />, { settings: { language: 'en' } });
  expect(screen.queryByText('Links need a connection.')).not.toBeInTheDocument();
  online.mockReturnValue(false);
  act(() => {
    window.dispatchEvent(new Event('offline'));
  });
  expect(screen.getByText('Links need a connection.')).toBeInTheDocument();
});
