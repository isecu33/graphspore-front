import { Carousel } from '@mantine/carousel';
import { Badge, Button, Center, Skeleton, Text } from '@mantine/core';
import { useState, type ReactNode } from 'react';
import { useMedia } from '@/api';
import { useTranslation } from '@/i18n';
import { hasModel } from '@/lib/models3d';
import { MediaFrame } from '@/ui';
import { ModelSlide } from './ModelSlide';
import { ModelThumb } from './ModelThumb';
import { PhotoImage } from './PhotoImage';
import { PhotoSlide } from './PhotoSlide';
import { PhotoViewer } from './PhotoViewer';
import { StageCreditsButton } from './StageCreditsButton';
import { examplesOf, useMediaMode, type MediaMode } from './photos';
import classes from './MediaView.module.css';

export interface MediaViewProps {
  /** Key from the API, such as "base/sac", "step/dig" or "species/phal". */
  mediaKey: string;
  /** Key with many different examples. Its photos take the place of the ones of `mediaKey` when it has any. */
  examplesKey?: string | null;
  /** Photo angle to put first. */
  lookAt?: string | null;
  /** Show this and nothing else. `both` puts the model before the photos. Left out, the person's preference counts. */
  mode?: MediaMode | 'both';
  /** What to show while the person has no preference. */
  defaultMode?: MediaMode;
  /** `thumb` is a small still picture for choices and lists: no credits, no controls, fills its parent. */
  variant?: 'stage' | 'thumb';
  /** Writes on a thumb that it is a 3D model, so that it does not pass for a photo. */
  markModel?: boolean;
  /** Any CSS height of the stage. */
  height?: string;
}

const STAGE_HEIGHT = 'min(38dvh, 320px)';

/**
 * Real photos or the 3D model of one media key. When the wanted kind does not exist it shows the other one, and
 * when there is nothing at all it renders nothing: ask useHasMedia() first if the layout depends on it.
 */
export function MediaView({
  mediaKey,
  examplesKey,
  lookAt,
  mode,
  defaultMode,
  variant = 'stage',
  markModel = false,
  height = STAGE_HEIGHT,
}: MediaViewProps) {
  const { t } = useTranslation(['media', 'common']);
  const preferred = useMediaMode(defaultMode);
  const { data, isPending, isError, refetch } = useMedia();
  const photos = examplesOf(data, { mediaKey, examplesKey, lookAt });
  const canModel = hasModel(mediaKey);
  const wanted = mode ?? preferred;
  const showModel = canModel && (wanted !== 'photo' || (!isPending && photos.length === 0));
  const showPhotos = wanted !== '3d' || !canModel;
  const firstPhoto = photos[0];
  const [slide, setSlide] = useState({ key: mediaKey, index: 0 });
  const [enlarged, setEnlarged] = useState<number | null>(null);

  if (variant === 'thumb') {
    if (showModel)
      return (
        <ThumbFrame
          tag={
            markModel && (
              <Badge component="span" size="sm" className={classes.modelTag}>
                {t('modelShort')}
              </Badge>
            )
          }
        >
          <ModelThumb mediaKey={mediaKey} />
        </ThumbFrame>
      );
    if (firstPhoto)
      return (
        <ThumbFrame>
          <PhotoImage photo={firstPhoto} size="thumb" />
        </ThumbFrame>
      );
    return isPending ? (
      <ThumbFrame>
        <Skeleton component="span" radius={0} />
      </ThumbFrame>
    ) : null;
  }

  const slides: { id: string; content: ReactNode }[] = [];
  // The key makes a new view, so that the cut button starts closed for each model.
  if (showModel) slides.push({ id: 'model', content: <ModelSlide key={mediaKey} mediaKey={mediaKey} /> });
  if (showPhotos)
    slides.push(
      ...photos.map((photo, index) => ({
        id: photo.id,
        content: (
          <PhotoSlide
            photo={photo}
            onEnlarge={() => {
              setEnlarged(index);
            }}
          />
        ),
      })),
    );

  if (slides.length === 0) {
    if (isPending) return <Skeleton height={height} radius="xl" role="status" aria-label={t('common:loading')} />;
    if (!isError) return null;
    return (
      <MediaFrame height={height}>
        <Center>
          <Text component="div" size="sm" c="dimmed" ta="center" role="alert">
            <p>{t('loadError')}</p>
            <Button size="sm" onClick={() => void refetch()}>
              {t('common:retry')}
            </Button>
          </Text>
        </Center>
      </MediaFrame>
    );
  }
  // The model has its own button in that corner.
  const isModelInView = showModel && (slide.key === mediaKey ? slide.index : 0) === 0;
  const credits = isModelInView ? undefined : <StageCreditsButton photos={photos} />;
  const viewer = <PhotoViewer photos={photos} index={enlarged} onIndexChange={setEnlarged} />;
  if (slides.length === 1)
    return (
      <>
        <MediaFrame height={height} action={credits}>
          {slides[0]?.content}
        </MediaFrame>
        {viewer}
      </>
    );
  return (
    <>
      <MediaFrame height={height} action={credits}>
        <Carousel
          // A new key starts again at the first picture.
          key={`${mediaKey}${showModel}`}
          type="media"
          height="100%"
          onSlideChange={(index) => {
            setSlide({ key: mediaKey, index });
          }}
          previousControlProps={{ 'aria-label': t('previous') }}
          nextControlProps={{ 'aria-label': t('next') }}
          // Dragging a model turns it. The arrows move past it.
          emblaOptions={{ align: 'start', watchDrag: (_api, event) => !isOnModel(event.target) }}
          classNames={{ root: classes.carousel }}
        >
          {slides.map(({ id, content }) => (
            <Carousel.Slide key={id}>{content}</Carousel.Slide>
          ))}
        </Carousel>
        <Text span className={classes.position}>
          {t('position', { number: (slide.key === mediaKey ? slide.index : 0) + 1, total: slides.length })}
        </Text>
      </MediaFrame>
      {viewer}
    </>
  );
}

const isOnModel = (target: EventTarget | null) => target instanceof Element && target.closest('canvas') !== null;
const ThumbFrame = ({ children, tag }: { children: ReactNode; tag?: ReactNode }) => (
  <MediaFrame variant="plain">
    {children}
    {tag}
  </MediaFrame>
);
