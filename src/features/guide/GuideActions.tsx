import { ActionIcon, Button } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

const ICON_SIZE = 22;

interface GuideActionsProps {
  onContinue: () => void;
  disabled?: boolean;
  loading?: boolean;
  /** After this step the API has nothing more to ask. */
  isLast?: boolean;
}

/** Back and continue. The words always say where the button leads. */
export function GuideActions({ onContinue, disabled, loading, isLast }: GuideActionsProps) {
  const { t } = useTranslation('guide');
  const { returnTo, back, isUpdating, path, currentStep } = useSession();
  const index = path.findIndex((step) => currentStep && 'id' in currentStep && step.id === currentStep.id);
  // Someone who went back walks their own path again before the guide ends.
  const leadsToCandidates = isLast && (index < 0 || index === path.length - 1);
  return (
    <>
      <ActionIcon size="xl" aria-label={returnTo ? t('backWithoutSaving') : t('back')} onClick={back}>
        <IconArrowLeft size={ICON_SIZE} aria-hidden />
      </ActionIcon>
      <Button variant="filled" onClick={onContinue} disabled={disabled} loading={isUpdating || loading}>
        {returnTo ? t('saveAndGoBack') : leadsToCandidates ? t('seeCandidates') : t('continue')}
      </Button>
    </>
  );
}
