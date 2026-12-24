import { Button, Paper, Stack, Text, Title } from '@mantine/core';
import type { Identification } from '@/api';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** What one night at home can still confirm. It is optional, so it is quiet and holds nothing back. */
export function HomeCheck({ laterSteps }: Pick<Identification, 'laterSteps'>) {
  const { t } = useTranslation('candidates');
  const labels = useLabels();
  const { atHome, continueAtHome } = useSession();
  if (laterSteps.length === 0) return null;
  return (
    <Paper component="section" p="md">
      <Stack gap="sm">
        <Title order={2}>{t('home.title')}</Title>
        <Text>{t('home.optional')}</Text>
        {!atHome && <Text>{t('home.take')}</Text>}
        <Text size="sm" c="dimmed">
          {t('home.steps', { steps: laterSteps.map(labels.stepName).join(', ') })}
        </Text>
        {/* At home the button of the screen already goes on with these steps. */}
        {!atHome && (
          <Button fullWidth onClick={continueAtHome}>
            {t('home.button')}
          </Button>
        )}
      </Stack>
    </Paper>
  );
}
