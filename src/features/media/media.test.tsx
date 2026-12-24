import { http, HttpResponse } from 'msw';
import { beforeEach, expect, it, vi } from 'vitest';
import * as models from '@/lib/models3d';
import { renderApp } from '@/test/app';
import { fireEvent, screen, userEvent, waitFor, within } from '@/test/render';
import { server } from '@/test/server';
import { MediaCreditsButton, MediaModeControl, MediaView } from './index';

vi.mock('@/lib/models3d');

const engineModel = {
  ok: true,
  element: document.createElement('canvas'),
  cut: vi.fn(),
  spin: vi.fn(),
  dispose: vi.fn(),
};
const mount = vi.fn(() => engineModel);

beforeEach(() => {
  mount.mockImplementation(() => engineModel);
  vi.mocked(models.hasModel).mockImplementation((key) => ['base/sac', 'step/press', 'base/root'].includes(key));
  vi.mocked(models.loadModels).mockResolvedValue({
    mount,
    info: () => ({ id: 'x', es: 'Bolsa rota', en: 'Torn bag', cuttable: true }),
  } as unknown as models.ModelEngine);
  vi.mocked(models.requestSnapshot).mockResolvedValue('data:image/png;base64,x');
});

it('shows all photos with author, licence and the note about the background', async () => {
  renderApp(<MediaView mediaKey="species/phal" lookAt="side" />, { settings: { language: 'es' } });
  const images = await screen.findAllByRole('img');
  expect(images.map((image) => image.getAttribute('alt'))).toEqual([
    expect.stringContaining('Ejemplar entero'),
    expect.stringContaining('Sombrero verde oliva'),
  ]);
  expect(screen.getByText(/Photographer A, CC BY 4.0, fondo oscurecido/)).toBeInTheDocument();
  // The links are behind one button, out of the way of the swipe and of the Tab key.
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: '2 fotos. Autores y licencias' }));
  expect(await screen.findByRole('link', { name: 'Photographer A' })).toHaveAttribute(
    'href',
    'https://www.inaturalist.org/photos/289189249',
  );
  expect(screen.getByRole('link', { name: 'CC BY 4.0' })).toBeInTheDocument();
});

it('mounts the model, cuts it and disposes of it', async () => {
  const { unmount } = renderApp(<MediaView mediaKey="base/sac" mode="3d" />, { settings: { language: 'en' } });
  expect(await screen.findByText('3D model, for guidance: Torn bag')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'See the cut' }));
  expect(engineModel.cut).toHaveBeenLastCalledWith(true);
  await userEvent.click(screen.getByRole('button', { name: 'Close the cut' }));
  expect(engineModel.cut).toHaveBeenLastCalledWith(false);
  unmount();
  expect(engineModel.dispose).toHaveBeenCalled();
});

it('says that the blue mark of the press step is an example', async () => {
  renderApp(<MediaView mediaKey="step/press" defaultMode="3d" />, { settings: { language: 'en' } });
  expect(await screen.findByText('3D model. The blue mark is only an example.')).toBeInTheDocument();
});

it('can load the model again after an error', async () => {
  vi.mocked(models.loadModels).mockRejectedValueOnce(new Error('offline'));
  renderApp(<MediaView mediaKey="base/sac" mode="3d" />, { settings: { language: 'en' } });
  expect(await screen.findByRole('alert')).toHaveTextContent('The 3D model could not be loaded.');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(/Torn bag/)).toBeInTheDocument();
});

it('uses the model when there are no photos, and nothing when there is neither', async () => {
  const { container } = renderApp(
    <>
      <MediaView mediaKey="base/root" mode="photo" />
      <MediaView mediaKey="base/none" />
    </>,
    { settings: { language: 'en' } },
  );
  expect(await screen.findByText(/Torn bag/)).toBeInTheDocument();
  expect(container.querySelectorAll('figure')).toHaveLength(1);
});

it('follows the choice of the person everywhere', async () => {
  const app = renderApp(
    <>
      <MediaModeControl mediaKeys={['base/sac']} />
      <MediaView mediaKey="base/sac" variant="thumb" />
    </>,
    { settings: { language: 'en' } },
  );
  expect((await screen.findByRole('img')).getAttribute('src')).toContain('/thumb/101979138.jpg');
  await userEvent.click(screen.getByRole('radio', { name: '3D' }));
  expect(app.session().settings.media).toBe('3d');
  await waitFor(() => {
    expect(document.querySelector('img')).toHaveAttribute('src', 'data:image/png;base64,x');
  });
});

it('says when a photo or the whole list cannot be loaded', async () => {
  const { unmount } = renderApp(<MediaView mediaKey="species/camp" />, { settings: { language: 'en' } });
  fireEvent.error(await screen.findByRole('img'));
  // The small one may be there when the large one is not.
  expect(screen.getByRole('img')).toHaveAttribute('src', expect.stringContaining('/thumb/229358247.jpg'));
  fireEvent.error(screen.getByRole('img'));
  expect(screen.getByText('This photo could not be loaded.')).toBeInTheDocument();
  unmount();

  server.use(http.get('*/v1/media', () => new HttpResponse(null, { status: 400 })));
  renderApp(<MediaView mediaKey="species/camp" />, { settings: { language: 'en' } });
  expect(await screen.findByRole('alert')).toHaveTextContent('The pictures could not be loaded.');
});

it('lists every photo in the credits', async () => {
  renderApp(<MediaCreditsButton />, { settings: { language: 'en' } });
  await userEvent.click(screen.getByRole('button', { name: 'Photos and licences' }));
  expect(await screen.findByText('Agaricus campestris')).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /Photographer/ })).toHaveLength(3);
});

it('says on a small picture that it is a model', async () => {
  renderApp(
    <>
      <MediaView mediaKey="base/root" variant="thumb" markModel />
      <MediaView mediaKey="species/camp" variant="thumb" markModel />
    </>,
    { settings: { language: 'en' } },
  );
  expect(await screen.findByRole('img', { name: /white cap/ })).toBeInTheDocument();
  expect(screen.getAllByText('3D model')).toHaveLength(1);
});

it('enlarges a photo with zoom, author and the way to the next one, and closes only that', async () => {
  renderApp(<MediaView mediaKey="species/phal" />, { settings: { language: 'en' } });
  await userEvent.click(await screen.findByRole('button', { name: /^Enlarge the photo: Olive-green/ }));
  const viewer = within(await screen.findByRole('dialog', { name: 'Photo 1 of 2' }));
  expect(viewer.getByRole('link', { name: 'Photographer A' })).toBeInTheDocument();
  expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  await userEvent.click(viewer.getByRole('button', { name: 'Zoom in' }));
  expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeEnabled();
  await userEvent.click(viewer.getByRole('button', { name: 'Next picture' }));
  expect(await screen.findByRole('dialog', { name: 'Photo 2 of 2' })).toHaveTextContent('Photographer B');
  await userEvent.keyboard('{Escape}');
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

it('prefers the key with many examples, and falls back while it has none', async () => {
  renderApp(
    <>
      <MediaView mediaKey="species/camp" examplesKey="examples/gill/white" />
      <MediaView mediaKey="species/camp" examplesKey="examples/gill/pink" />
    </>,
    { settings: { language: 'en' } },
  );
  expect(await screen.findByRole('button', { name: /^2 photos/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /^1 photo\b/ })).toBeInTheDocument();
});
