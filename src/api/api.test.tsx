import { QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { afterEach, expect, it } from 'vitest';
import { content } from '@/test/fixtures/content';
import { renderHook, waitFor } from '@/test/render';
import { server } from '@/test/server';
import { createCatalog } from './catalog';
import { apiUrl } from './config';
import { useContent, useMedia, usePreview } from './hooks';
import { createQueryClient } from './queryClient';

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>;
}
const input = { answers: {}, doneActions: [], settings: {} };

afterEach(() => {
  delete window.__CONFIG__;
});

it('takes the address of the API from /config.js', () => {
  expect(apiUrl()).toBe(window.location.origin);
  window.__CONFIG__ = { apiUrl: 'https://api.example/base/' };
  expect(apiUrl()).toBe('https://api.example/base');
});

it('completes the addresses of the photos', async () => {
  const { result } = renderHook(useMedia, { wrapper });
  await waitFor(() => {
    expect(result.current.data?.photos['289189249']?.url).toBe(
      `${window.location.origin}/media/photos/large/289189249.jpg`,
    );
  });
});

it('does not repeat a request that the API refused', async () => {
  let requests = 0;
  server.use(
    http.get('*/v1/content', () => {
      requests++;
      return HttpResponse.json({ error: { code: 'bad', message: 'No' } }, { status: 400 });
    }),
  );
  const { result } = renderHook(useContent, { wrapper });
  await waitFor(() => {
    expect(result.current.error).toMatchObject({ kind: 'request', status: 400 });
  });
  expect(requests).toBe(1);
});

it('repeats a request when the API fails for a moment', async () => {
  server.use(http.get('*/v1/content', () => new HttpResponse(null, { status: 503 }), { once: true }));
  const { result } = renderHook(useContent, { wrapper });
  await waitFor(
    () => {
      expect(result.current.data?.version).toBe('test');
    },
    { timeout: 3000 },
  );
});

it('previews only a choice, and never shows the warnings of another one', async () => {
  const { result, rerender } = renderHook(({ choice }) => usePreview(input, 'base', choice), {
    wrapper,
    initialProps: { choice: null as string | null },
  });
  expect(result.current.fetchStatus).toBe('idle');
  rerender({ choice: 'sac' });
  await waitFor(() => {
    expect(result.current.data?.warnings).toHaveLength(1);
  });
  rerender({ choice: 'plain' });
  expect(result.current.data).toBeUndefined();
});

it('finds content by id, tests with and without prefix', () => {
  const catalog = createCatalog(content);
  expect(catalog.test('camp-phal')).toBe(catalog.test('t:camp-phal'));
  expect(catalog.answerStep('t:camp-phal')).toMatchObject({ kind: 'test', stepId: 't:camp-phal' });
  expect(catalog.answerStep('base')?.kind).toBe('question');
  expect(catalog.answerStep('nothing')).toBeUndefined();
  expect(catalog.species('phal')?.danger).toBe('deadly');
  expect(catalog.stageName('spot')).toBe('Spot it');
});

it('does not offer an underside without a cap to a mushroom that has one', () => {
  const catalog = createCatalog(content);
  const ids = (answers: Record<string, string>) => catalog.choices('under', answers).map(({ id }) => id);
  expect(ids({ form: 'cap' })).toEqual(['gills', 'ridges', 'pores']);
  expect(ids({ form: 'unsure' })).toEqual(['gills', 'ridges', 'pores', 'pits']);
});
