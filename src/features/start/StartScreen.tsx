import { Alert, Button, Select, Text, Title } from '@mantine/core';
import { useCatalog } from '@/api';
import { EmergencyButton } from '@/features/emergency';
import { MediaView } from '@/features/media';
import { OfflineCard } from '@/features/offline';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';
import { PracticeList } from './PracticeList';

const HERO_KEY = 'species/musc';
/** Low enough for the warning and the emergency button to be in sight on a small phone. */
const HERO_HEIGHT = 'min(20dvh, 200px)';

export function StartScreen() {
  const { t } = useTranslation(['start', 'common']);
  const { content } = useCatalog();
  const { settings, updateSettings, begin, hasProgress, hasPrevious, restorePrevious } = useSession();
  return (
    <ScreenLayout
      title={t('common:appName')}
      actions={
        <Button variant="filled" onClick={begin}>
          {hasProgress ? t('resume') : t('begin')}
        </Button>
      }
    >
      <MediaView mediaKey={HERO_KEY} mode="3d" height={HERO_HEIGHT} />
      <Alert color="danger" variant="light" title={t('warning.title')}>
        {t('warning.text', { count: content.species.length })}
      </Alert>
      <EmergencyButton fullWidth />
      <Title order={2}>{t('heading')}</Title>
      <Text>{t('intro')}</Text>
      <Select
        label={t('region')}
        value={settings.region}
        data={content.regions.map(({ id, name }) => ({ value: id, label: name }))}
        onChange={(region) => {
          if (region) updateSettings({ region });
        }}
      />
      <OfflineCard variant="short" />
      {hasPrevious && <Button onClick={restorePrevious}>{t('previous')}</Button>}
      <PracticeList />
    </ScreenLayout>
  );
}
