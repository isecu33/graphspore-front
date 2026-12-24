import { Button, Center, Loader, Text } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import { useApiLanguage } from '@/api';
import { useTranslation } from '@/i18n';
import { loadModels, type ModelInfo, type MountedModel } from '@/lib/models3d';
import { MediaFrame } from '@/ui';

/** Its blue mark is invented, so the caption says so. */
const EXAMPLE_MARK_KEY = 'step/press';

type Status = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; info: ModelInfo | null };

/** A model that can be turned and, when it makes sense, cut open. */
export function ModelSlide({ mediaKey }: { mediaKey: string }) {
  const { t } = useTranslation(['media', 'common']);
  const language = useApiLanguage();
  const box = useRef<HTMLSpanElement>(null);
  const model = useRef<MountedModel | null>(null);
  const [status, setStatus] = useState<Status>({ state: 'loading' });
  const [isCut, setIsCut] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let unmounted = false;
    loadModels()
      .then((engine) => {
        if (unmounted || !box.current) return;
        // The engine itself stays still when the phone asks for reduced motion.
        const mounted = engine.mount(box.current, mediaKey, { spin: true });
        model.current = mounted;
        setStatus(mounted.ok ? { state: 'ready', info: engine.info(mediaKey) } : { state: 'failed' });
      })
      .catch(() => {
        if (!unmounted) setStatus({ state: 'failed' });
      });
    return () => {
      unmounted = true;
      model.current?.dispose();
      model.current = null;
    };
  }, [mediaKey, attempt]);

  const description = status.state === 'ready' ? status.info?.[language] : undefined;
  useEffect(() => {
    if (description) model.current?.element.setAttribute('aria-label', description);
  }, [description]);

  const caption =
    mediaKey === EXAMPLE_MARK_KEY ? t('modelPress') : description ? t('modelOf', { description }) : t('model');
  return (
    <MediaFrame
      variant="plain"
      captionPosition="below"
      caption={caption}
      action={
        status.state === 'ready' &&
        status.info?.cuttable && (
          <Button
            size="sm"
            variant="filled"
            color="var(--mantine-color-text)"
            c="var(--mantine-color-body)"
            aria-pressed={isCut}
            onClick={() => {
              model.current?.cut(!isCut);
              setIsCut(!isCut);
            }}
          >
            {isCut ? t('cutClose') : t('cutOpen')}
          </Button>
        )
      }
    >
      <span ref={box} />
      {status.state === 'loading' && (
        <Center>
          <Loader aria-label={t('common:loading')} />
        </Center>
      )}
      {status.state === 'failed' && (
        <Center p="md">
          <Text component="div" size="sm" c="dimmed" ta="center" role="alert">
            <p>{t('modelError')}</p>
            <Button
              size="sm"
              onClick={() => {
                setStatus({ state: 'loading' });
                setAttempt(attempt + 1);
              }}
            >
              {t('common:retry')}
            </Button>
          </Text>
        </Center>
      )}
    </MediaFrame>
  );
}
