import { useMemo } from 'react';
import { useCatalog, type Danger, type MixupDanger, type Species } from '@/api';
import { convertLengths, useTranslation } from '@/i18n';
import { useSettings } from './context';

export interface Labels {
  /** Any text from the API, with sizes in the units the person chose. */
  text: (text: string) => string;
  /** Short name of a question or test, with a capital. */
  stepName: (stepId: string) => string;
  /** Words of an answer, also for "unsure" and "none". */
  choice: (stepId: string, choice: string) => string;
  /** Latin or common name, as chosen in the settings. */
  species: (speciesId: string) => string;
  /** The first of several common names, for tight places. */
  speciesShort: (speciesId: string) => string;
  /** The name that `species` leaves out, or null when both are the same. */
  speciesOther: (speciesId: string) => string | null;
  /** How dangerous a species is, in words. */
  danger: (danger: Danger) => string;
  /** What a mix-up can do. */
  mixupDanger: (danger: MixupDanger) => string;
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Names from the API, the way the person's settings ask for them. */
export function useLabels(): Labels {
  const catalog = useCatalog();
  const { units, language, latinFirst } = useSettings();
  const { t } = useTranslation();

  return useMemo(() => {
    const text = (value: string) => convertLengths(value, units, language);
    const names = (id: string): [string, string] => {
      const species: Species | undefined = catalog.species(id);
      if (!species) return ['', ''];
      return latinFirst ? [species.latin, species.common] : [species.common, species.latin];
    };
    return {
      text,
      stepName: (stepId) => capital(catalog.answerStep(stepId)?.step.name ?? ''),
      choice: (stepId, choice) => {
        if (choice === 'unsure') return t('choice.unsure');
        const found = catalog.answerStep(stepId)?.step.choices.find(({ id }) => id === choice);
        // Questions can have an answer with this id, such as "no ring". Only tests use it for "none of these".
        if (!found && choice === 'none') return t('choice.none');
        return text(found?.label ?? '');
      },
      species: (id) => names(id)[0],
      speciesShort: (id) => names(id)[0].split(',')[0] ?? '',
      speciesOther: (id) => {
        const [first, second] = names(id);
        return first === second ? null : second;
      },
      danger: (danger) => t(`danger.${danger}`),
      mixupDanger: (danger) => t(`mixupDanger.${danger}`),
    };
  }, [catalog, units, language, latinFirst, t]);
}
