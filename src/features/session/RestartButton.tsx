import { Button, type ButtonProps } from '@mantine/core';
import { IconRefresh } from '@tabler/icons-react';
import { useTranslation } from '@/i18n';
import { useSession } from './context';

const ICON_SIZE = 18;

/** Starts with another mushroom at once. It asks nothing, because UndoNotice offers the way back. */
export function RestartButton(props: ButtonProps) {
  const { t } = useTranslation();
  const { hasProgress, restart } = useSession();
  if (!hasProgress) return null;
  return (
    <Button leftSection={<IconRefresh size={ICON_SIZE} aria-hidden />} {...props} onClick={restart}>
      {t('restart.button')}
    </Button>
  );
}
