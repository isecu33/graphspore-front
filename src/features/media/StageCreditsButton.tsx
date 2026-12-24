import { Button } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconInfoCircle } from '@tabler/icons-react';
import type { Photo } from '@/api';
import { useTranslation } from '@/i18n';
import { Sheet } from '@/ui';
import { PhotoCreditList } from './PhotoCreditList';
import classes from './MediaView.module.css';

const ICON_SIZE = 18;

/** One button for the links of all the photos on a stage, instead of several small links on each picture. */
export function StageCreditsButton({ photos }: { photos: readonly Photo[] }) {
  const { t } = useTranslation(['media', 'common']);
  const [opened, { open, close }] = useDisclosure(false);
  const count = t('photoCount', { count: photos.length });
  return (
    <>
      <Button
        size="sm"
        className={classes.credits}
        leftSection={<IconInfoCircle size={ICON_SIZE} aria-hidden />}
        aria-label={t('stageCredits', { photos: count })}
        onClick={open}
      >
        {count}
      </Button>
      <Sheet opened={opened} onClose={close} title={t('credits.title')} closeLabel={t('common:close')}>
        <PhotoCreditList photos={photos} />
      </Sheet>
    </>
  );
}
