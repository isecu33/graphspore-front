import { Button, Stack } from '@mantine/core';
import { useState } from 'react';
import type { OfflineState } from '@/api';
import { useTranslation } from '@/i18n';
import { ChoiceCard, ChoiceGroup } from '@/ui';
import { useSizes, weightOf } from './useSizes';

interface DownloadChoiceProps {
  bytes: NonNullable<OfflineState['offer']>['bytes'];
  onDownload: (withLarge: boolean) => void;
}

const LARGE = 'large';

/** Which photos to take, with what each choice weighs. */
export function DownloadChoice({ bytes, onDownload }: DownloadChoiceProps) {
  const { t } = useTranslation('offline');
  const { size } = useSizes();
  const [photos, setPhotos] = useState('small');
  return (
    <Stack gap="sm">
      <ChoiceGroup label={t('photos')} value={photos} onChange={setPhotos}>
        <ChoiceCard value="small" label={t('small')} description={size(weightOf(bytes, false))} />
        <ChoiceCard value={LARGE} label={t('large')} description={size(weightOf(bytes, true))} />
      </ChoiceGroup>
      <Button
        onClick={() => {
          onDownload(photos === LARGE);
        }}
      >
        {t('download')}
      </Button>
    </Stack>
  );
}
