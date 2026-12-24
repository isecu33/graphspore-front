import { Button } from '@mantine/core';
import { useTranslation } from '@/i18n';

interface ChooseButtonProps {
  name: string;
  isPicked: boolean;
  onClick: () => void;
}

/** Takes this choice as the answer. */
export function ChooseButton({ name, isPicked, onClick }: ChooseButtonProps) {
  const { t } = useTranslation('compare');
  return (
    <Button
      fullWidth
      px="sm"
      size="md"
      variant="filled"
      aria-label={isPicked ? t('keepNamed', { choice: name }) : t('chooseNamed', { choice: name })}
      onClick={onClick}
    >
      {isPicked ? t('keep') : t('choose')}
    </Button>
  );
}
