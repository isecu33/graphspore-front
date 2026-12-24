import { Center, Text } from '@mantine/core';
import { IconPhotoOff } from '@tabler/icons-react';
import { useIsOnline } from '@/features/offline';
import { useTranslation } from '@/i18n';

const ICON_SIZE = 22;

/** Stands where a photo cannot be shown, and says why. */
export function PhotoMissing() {
  const { t } = useTranslation('media');
  const isOnline = useIsOnline();
  return (
    <Center component="span" p="xs">
      <Text span size="xs" c="dimmed" ta="center">
        <IconPhotoOff size={ICON_SIZE} aria-hidden />
        <br />
        {isOnline ? t('photoError') : t('notSaved')}
      </Text>
    </Center>
  );
}
