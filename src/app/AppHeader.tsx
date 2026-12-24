import { ActionIcon, Group } from '@mantine/core';
import { IconAdjustmentsHorizontal } from '@tabler/icons-react';
import { useCatalog } from '@/api';
import { RestartButton, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { StageTrack } from '@/ui';

const ICON_SIZE = 22;

export function AppHeader({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { t } = useTranslation();
  const { content, stageName } = useCatalog();
  const { currentStep, openTab } = useSession();
  const stage = currentStep && currentStep.kind !== 'start' ? currentStep.stage : null;
  return (
    <Group wrap="nowrap" gap="sm" justify="flex-end">
      {currentStep?.kind !== 'start' && (
        <StageTrack
          stages={content.stages.map(({ id, name }) => ({ id, label: name }))}
          value={stage}
          label={stage ? t('header.openGraphStage', { stage: stageName(stage) }) : t('header.openGraph')}
          onClick={() => {
            openTab('graph');
          }}
        />
      )}
      <RestartButton size="sm" px="sm" flex="none" />
      <ActionIcon aria-label={t('header.settings')} onClick={onOpenSettings}>
        <IconAdjustmentsHorizontal size={ICON_SIZE} />
      </ActionIcon>
    </Group>
  );
}
