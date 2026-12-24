import { Accordion, Alert, List, Stack, Text } from '@mantine/core';
import { useCatalog, type Action, type Content } from '@/api';
import { EmergencyButton } from '@/features/emergency';
import { MediaModeControl, MediaView, useHasMedia } from '@/features/media';
import { SourceLinks } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';
import { GuideActions } from './GuideActions';
import { StepHeader } from './StepHeader';

const LAST_STAGE = 'expert';

/** Whether nothing else is left to do in the last stage. */
function isLastAction(action: Action, { actions }: Content, doneActions: readonly string[]): boolean {
  if (action.stage !== LAST_STAGE) return false;
  return actions.every(({ id, stage }) => stage !== LAST_STAGE || id === action.id || doneActions.includes(id));
}

/** Something to do before the next questions. */
export function ActionStep({ action }: { action: Action }) {
  const { t } = useTranslation('guide');
  const labels = useLabels();
  const hasMedia = useHasMedia();
  const { content, stageName } = useCatalog();
  const { completeAction, doneActions } = useSession();
  const mediaKey = action.mediaKeys.find(hasMedia);
  return (
    <ScreenLayout
      header={<StepHeader stage={stageName(action.stage)} />}
      title={labels.text(action.title)}
      actions={
        <GuideActions
          isLast={isLastAction(action, content, doneActions)}
          onContinue={() => {
            completeAction(action.id);
          }}
        />
      }
    >
      {action.stage === LAST_STAGE && (
        <Alert color="danger" variant="light">
          <Stack gap="sm">
            {t('emergency')}
            <EmergencyButton fullWidth />
          </Stack>
        </Alert>
      )}
      {mediaKey && (
        <>
          <MediaModeControl mediaKeys={[mediaKey]} defaultMode="3d" />
          <MediaView mediaKey={mediaKey} defaultMode="3d" />
        </>
      )}
      <List type="ordered">
        {action.steps.map((step) => (
          <List.Item key={step}>{labels.text(step)}</List.Item>
        ))}
      </List>
      <Alert role="note" title={t('action.expected')}>
        {labels.text(action.expected)}
      </Alert>
      <Alert role="note" color="danger" variant="light" title={t('action.mistake')}>
        {labels.text(action.mistake)}
      </Alert>
      <Accordion>
        <Accordion.Item value="why">
          <Accordion.Control>{t('action.why')}</Accordion.Control>
          <Accordion.Panel>
            <Stack gap="sm">
              <Text>{labels.text(action.why)}</Text>
              <SourceLinks sources={action.sources} />
            </Stack>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </ScreenLayout>
  );
}
