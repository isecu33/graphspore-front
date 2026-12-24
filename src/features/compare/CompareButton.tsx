import { ActionIcon, Button, type ButtonProps } from '@mantine/core';
import { IconPhotoSearch } from '@tabler/icons-react';
import { useTranslation } from '@/i18n';

const ICON_SIZE = 20;

interface CompareButtonProps extends ButtonProps {
  onClick: () => void;
  /** Name of one choice: the button is then an icon that opens the examples of that choice. */
  choice?: string;
}

/** Opens the comparison of the choices of a step. */
export function CompareButton({ choice, onClick, ...props }: CompareButtonProps) {
  const { t } = useTranslation('compare');
  const icon = <IconPhotoSearch size={ICON_SIZE} aria-hidden />;
  if (choice !== undefined)
    return (
      <ActionIcon aria-label={t('openAt', { choice })} onClick={onClick}>
        {icon}
      </ActionIcon>
    );
  return (
    <Button leftSection={icon} {...props} onClick={onClick}>
      {t('open')}
    </Button>
  );
}
