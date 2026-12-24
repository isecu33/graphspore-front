import { useMemo } from 'react';
import { useCatalog } from '@/api';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { isPoisonous } from './danger';

export interface SpeciesText {
  isPoisonous: (speciesId: string | null) => boolean;
  /** "Death cap (deadly)". `short` takes the first of several common names. */
  withDanger: (speciesId: string, options?: { short?: boolean }) => string;
  /** The same, and says when the species is not recorded in the chosen region. */
  withRegion: (species: { speciesId: string; inRegion: boolean }, options?: { short?: boolean }) => string;
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** One way to write a species next to its danger, for every screen with results. */
export function useSpeciesText(): SpeciesText {
  const catalog = useCatalog();
  const labels = useLabels();
  const { t } = useTranslation('results');
  return useMemo(() => {
    const withDanger: SpeciesText['withDanger'] = (id, options) => {
      const name = options?.short ? labels.speciesShort(id) : labels.species(id);
      const species = catalog.species(id);
      return species ? t('withDanger', { name, danger: lowerFirst(labels.danger(species.danger)) }) : name;
    };
    return {
      isPoisonous: (id) => id !== null && isPoisonous(catalog.species(id)?.danger),
      withDanger,
      withRegion: ({ speciesId, inRegion }, options) => {
        const name = withDanger(speciesId, options);
        return inRegion ? name : t('withRegion', { name, region: t('notInRegion') });
      },
    };
  }, [catalog, labels, t]);
}
