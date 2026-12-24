import { Stack, Title } from '@mantine/core';
import type { Recheck } from '@/api';
import { useSpeciesText } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { RowButton } from '@/ui';

/** The answers whose mistake would matter most. */
export function RecheckList({ recheck }: { recheck: readonly Recheck[] }) {
  const { t } = useTranslation('graph');
  const labels = useLabels();
  const species = useSpeciesText();
  const { goTo } = useSession();
  if (!recheck.length) return null;

  const why = ({ reason, speciesId }: Recheck) =>
    speciesId === null
      ? t(`recheck.${reason}`)
      : t(`recheck.${reason}Species`, { name: species.withDanger(speciesId, { short: true }) });

  return (
    <Stack component="section" gap="xs">
      <Title order={2}>{t('recheck.title')}</Title>
      {recheck.map((item) => (
        <RowButton
          key={item.stepId}
          label={labels.stepName(item.stepId)}
          description={why(item)}
          onClick={() => {
            goTo(item.stepId, { returnTo: 'graph' });
          }}
        />
      ))}
    </Stack>
  );
}
