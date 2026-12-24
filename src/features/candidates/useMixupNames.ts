import { useCatalog, type Mixup } from '@/api';
import { useLabels } from '@/features/session';

/**
 * Names of the species in a mix-up. They come from the species list, so that a species has one name on the whole
 * screen, and from the mix-up only for species that the app does not know.
 */
export function useMixupNames(): (mixupId: string) => { species: string[]; lookalikes: string[] } | undefined {
  const catalog = useCatalog();
  const labels = useLabels();
  const names = (items: Mixup['species']) => items.map(({ id, name }) => (id && labels.species(id)) || name);
  return (mixupId) => {
    const mixup = catalog.mixup(mixupId);
    return mixup && { species: names(mixup.species), lookalikes: names(mixup.lookalikes) };
  };
}
