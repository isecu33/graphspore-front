import { useCatalog, type Deviation } from '@/api';
import { useSpeciesText } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';

/** One line about where another answer would lead. New dangers matter more than a new first candidate. */
export function useDeviationText(): (deviation: Deviation) => string {
  const { t } = useTranslation('graph');
  const catalog = useCatalog();
  const labels = useLabels();
  const species = useSpeciesText();
  const isDeadly = (id: string) => catalog.species(id)?.danger === 'deadly';

  return ({ newDangers, leadSpeciesId }) => {
    // The API puts the species of the region first. A deadly one of the region is the one to name.
    const first = newDangers.find(({ speciesId, inRegion }) => inRegion && isDeadly(speciesId)) ?? newDangers[0];
    if (first) {
      const name = species.withRegion(first, { short: true });
      const count = newDangers.length - 1;
      return count > 0 ? t('wouldBringInMore', { name, count }) : t('wouldBringIn', { name });
    }
    return leadSpeciesId ? t('wouldLeadTo', { name: labels.speciesShort(leadSpeciesId) }) : t('noCandidateLeft');
  };
}
