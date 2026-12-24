import { Button, type ButtonProps } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useTranslation } from '@/i18n';
import { Sheet } from '@/ui';
import { MediaCredits } from './MediaCredits';

export function MediaCreditsButton(props: ButtonProps) {
  const { t } = useTranslation(['media', 'common']);
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <>
      <Button {...props} onClick={open}>
        {t('credits.title')}
      </Button>
      <Sheet opened={opened} onClose={close} title={t('credits.title')} closeLabel={t('common:close')}>
        <MediaCredits />
      </Sheet>
    </>
  );
}
