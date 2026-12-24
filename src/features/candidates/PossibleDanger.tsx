import { Anchor, List, Text } from '@mantine/core';
import { Fragment } from 'react';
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
        {danger.conflicts.length === 0
          ? t('stillPossible.noConflicts')
          : danger.conflicts.map((stepId, index) => (
              <Fragment key={stepId}>
                {index === 0 ? `${t('stillPossible.conflicts')} ` : ', '}
                <Anchor
                  component="button"
                  type="button"
                  onClick={() => {
                    goTo(stepId, { returnTo: 'candidates' });
                  }}
                >
                  {labels.stepName(stepId).toLowerCase()}
                </Anchor>
              </Fragment>
            ))}
      </Text>
      <Text size="sm">{labels.text(catalog.species(danger.speciesId)?.note ?? '')}</Text>
    </List.Item>
  );
}
