import { Alert, List } from '@mantine/core';
import type { Candidate } from '@/api';
import { useSpeciesText } from '@/features/results';
import { useTranslation } from '@/i18n';
import { FoldedList } from './FoldedList';
import { PossibleDanger } from './PossibleDanger';

/** Early on there can be a dozen. The names of the others stay in sight. */
const SHOWN = 4;

/** Deadly species that are no candidates but that the answers do not exclude, the closest ones first. */
export function StillPossible({ dangers }: { dangers: readonly Candidate[] }) {
  const { t } = useTranslation('candidates');
  const species = useSpeciesText();
  if (!dangers.length) return null;
  const folded = dangers.slice(SHOWN);
  const list = (items: readonly Candidate[]) => (
    <List spacing="sm">
      {items.map((danger) => (
        <PossibleDanger key={danger.speciesId} danger={danger} />
      ))}
    </List>
  );
  return (
    <Alert color="danger" variant="light" title={t('stillPossible.title')}>
      {list(dangers.slice(0, SHOWN))}
      {folded.length > 0 && (
        <FoldedList
          label={t('stillPossible.more', { count: folded.length })}
          description={folded.map((danger) => species.withRegion(danger)).join(', ')}
        >
          {list(folded)}
        </FoldedList>
      )}
    </Alert>
  );
}
