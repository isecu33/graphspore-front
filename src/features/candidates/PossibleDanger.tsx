import { Button, Group, List, Text } from '@mantine/core';
import { useCatalog, type Candidate } from '@/api';
import { useSpeciesText } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** A species that is still possible, with links to the answers that do not fit it. */
export function PossibleDanger({ danger }: { danger: Candidate }) {
  const { t } = useTranslation('candidates');
  const catalog = useCatalog();
  const labels = useLabels();
  const species = useSpeciesText();
  const { goTo } = useSession();
  return (
    <List.Item>
      <Text fw={600}>{species.withRegion(danger)}</Text>
      <Text size="sm">
        {danger.conflicts.length === 0 ? t('stillPossible.noConflicts') : t('stillPossible.conflicts')}
      </Text>
      {danger.conflicts.length > 0 && (
        <Group gap="xs" my="xs">
          {danger.conflicts.map((stepId) => (
            <Button
              key={stepId}
              size="sm"
              onClick={() => {
                goTo(stepId, { returnTo: 'candidates' });
              }}
            >
              {labels.stepName(stepId)}
            </Button>
          ))}
        </Group>
      )}
      <Text size="sm">{labels.text(catalog.species(danger.speciesId)?.note ?? '')}</Text>
    </List.Item>
  );
}
