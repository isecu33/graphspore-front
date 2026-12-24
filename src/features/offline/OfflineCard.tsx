import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import { isReady, offlineStatus, useOffline } from '@/api';
import { useTranslation } from '@/i18n';
import { DownloadChoice } from './DownloadChoice';
import { DownloadProgress } from './DownloadProgress';
import { RemoveDownload } from './RemoveDownload';
import { useSizes, weightOf } from './useSizes';

interface OfflineCardProps {
  /** `full` also has what is seldom needed: more photos and deleting. `short` is for the start screen. */
  variant: 'short' | 'full';
}

/** Downloads the guide for places without coverage, and says what is saved. */
export function OfflineCard({ variant }: OfflineCardProps) {
  const { t } = useTranslation('offline');
  const { size, date } = useSizes();
  const { state, download } = useOffline();
  const { record, offer, photos, problem, job, withLarge } = state;
  const status = offlineStatus(state);
  const isFull = variant === 'full';
  if (status === 'unavailable' || (!isFull && status === 'unsupported')) return null;

  const isSaved = record !== null && status !== 'broken' && status !== 'downloading';
  const again = () => void download(withLarge);
  return (
    <Paper component="section" p="md" aria-label={t('title')}>
      <Stack gap="sm">
        <Title order={isFull ? 3 : 2}>{t('title')}</Title>
        {!record && status !== 'unsupported' && <Text>{t('intro')}</Text>}
        {status === 'unsupported' && <Text>{t('unsupported')}</Text>}
        {status === 'unreachable' && <Text>{t('unreachable')}</Text>}
        {status === 'absent' && offer && (
          <DownloadChoice bytes={offer.bytes} onDownload={(large) => void download(large)} />
        )}
        {job && <DownloadProgress {...job} />}
        {status === 'broken' && (
          <>
            <Text role="status">{t('broken')}</Text>
            <Button onClick={again}>{t('downloadAgain')}</Button>
          </>
        )}
        {isSaved && (
          <div>
            <Text fw={600} role="status">
              {isReady(state) && t('ready')}
            </Text>
            <Text size="sm" c="dimmed">
              {t('savedAt', { date: date(record.savedAt), size: size(weightOf(record.bytes, record.withLarge)) })}
            </Text>
          </div>
        )}
        {status === 'stopped' && problem && (
          <>
            <Text role="alert">{t(`problem.${problem}`)}</Text>
            <Button onClick={again}>{t('resume')}</Button>
            {problem === 'space' && withLarge && <Button onClick={() => void download(false)}>{t('onlySmall')}</Button>}
          </>
        )}
        {status === 'incomplete' && (
          <>
            <Text>{t('missing', { count: photos.wanted - photos.saved })}</Text>
            <Button onClick={again}>{t('getMissing')}</Button>
          </>
        )}
        {status === 'outdated' && (
          <>
            <Text>{t('outdated')}</Text>
            <Button onClick={again}>{t('update')}</Button>
          </>
        )}
        {isSaved && state.isWaiting && <Text>{t('waiting')}</Text>}
        {isSaved && isFull && (
          <>
            {!state.isPersisted && (
              <Text size="sm" c="dimmed">
                {t('notPersisted')}
              </Text>
            )}
            {!record.withLarge && status !== 'outdated' && (
              <Button onClick={() => void download(true)}>{t('addLarge', { size: size(record.bytes.photos) })}</Button>
            )}
            <RemoveDownload />
          </>
        )}
      </Stack>
    </Paper>
  );
}
