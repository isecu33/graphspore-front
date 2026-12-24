import { Badge } from '@mantine/core';
import { useTranslation } from '@/i18n';
import { markedTrait } from './keyTraits';

/** Marks the answer that settles a vital trait, such as the volva, with the name people know it by. */
export function TraitTag({ stepId }: { stepId: string }) {
  const { t } = useTranslation('results');
  const trait = markedTrait(stepId);
  return trait ? (
    <Badge component="span" size="sm">
      {t(`trait.${trait}`)}
    </Badge>
  ) : null;
}
