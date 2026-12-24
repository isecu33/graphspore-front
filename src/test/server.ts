import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import type { SessionInput } from '@/api';
import { content } from './fixtures/content';
import { media } from './fixtures/media';
import { graph, identification, preview } from './fixtures/results';

export const handlers = [
  http.get('*/v1/content', ({ request }) => {
    const language = new URL(request.url).searchParams.get('lang') === 'es' ? 'es' : 'en';
    // The words stay English: tests of the Spanish interface look at the interface texts.
    return HttpResponse.json({ ...content, language });
  }),
  http.get('*/v1/media', () => HttpResponse.json(media)),
  http.post<never, SessionInput>('*/v1/identify', async ({ request }) =>
    HttpResponse.json(identification(await request.json())),
  ),
  http.post<never, SessionInput & { stepId: string; choice: string }>('*/v1/identify/preview', async ({ request }) => {
    const { stepId, choice } = await request.json();
    return HttpResponse.json(preview(stepId, choice));
  }),
  http.post<never, SessionInput>('*/v1/identify/graph', async ({ request }) =>
    HttpResponse.json(graph(await request.json())),
  ),
];

/** Change an answer of the API in one test with server.use(...). */
export const server = setupServer(...handlers);
