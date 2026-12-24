import { isTestStep, useCatalog, type Candidate } from '@/api';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import type { Fact, FactState } from '@/ui';
import { SHAPE } from './useAnsweredStep';

export type FitGroup = 'fits' | 'possible' | 'weakSupport' | 'conflicts' | 'unchecked';
/** The order in which people read them. The count, the bar and the data sheet all go through this list. */
export const FIT_GROUPS = ['fits', 'possible', 'weakSupport', 'conflicts', 'unchecked'] as const satisfies FitGroup[];
const STATE_OF: Record<Exclude<FitGroup, 'unchecked'>, FactState> = {
  fits: 'match',
  possible: 'partial',
  weakSupport: 'partial',
  conflicts: 'conflict',
};

export interface CandidateFacts {
  determined: Fact[];
  unchecked: Fact[];
  /** Names of answered questions that the sources of this species say nothing about. */
  withoutData: string[];
}

/** Rows of the data sheet, made from the same lists of the API as the count of what fits. */
export function useCandidateFacts(candidate: Candidate): CandidateFacts {
  const { t } = useTranslation('candidates');
  const { content, species } = useCatalog();
  const labels = useLabels();
  const { identification } = useSession();
  const answers = identification?.answers ?? {};
  const traits = species(candidate.speciesId)?.traits ?? [];

  const toFact = (stepId: string, group: FitGroup): Fact => {
    const trait = traits.find(({ questionId }) => questionId === stepId);
    const words = (choices: readonly string[] = []) =>
      choices.map((choice) => labels.choice(stepId, choice).toLowerCase()).join(', ');
    const answer = answers[stepId];
    // Repeating the answer as the only typical one adds nothing.
    const onlyTheAnswer = trait?.typical.length === 1 && trait.typical[0] === answer;
    const notes = [
      trait?.typical.length && !onlyTheAnswer ? t('sheet.typical', { values: words(trait.typical) }) : null,
      trait?.possible.length ? t('sheet.alsoPossible', { values: words(trait.possible) }) : null,
    ].filter((note) => note !== null);
    const fact: Fact = { id: stepId, label: labels.stepName(stepId), notes };
    if (group === 'unchecked') return fact;
    return {
      ...fact,
      value: answer === undefined ? undefined : labels.choice(stepId, answer),
      state: STATE_OF[group],
      stateLabel: t(`fit.${group}`),
    };
  };

  const fieldOrder = new Map(content.questions.map(({ id }, index) => [id, index]));
  const position = (id: string) => fieldOrder.get(id) ?? Infinity;
  const inFieldOrder = (a: Fact, b: Fact) => {
    const [first, second] = [position(a.id), position(b.id)];
    return first === second ? 0 : first - second;
  };
  const rows = (group: FitGroup) => candidate[group].map((stepId) => toFact(stepId, group));

  return {
    determined: FIT_GROUPS.filter((group) => group !== 'unchecked')
      .flatMap(rows)
      .sort(inFieldOrder),
    unchecked: rows('unchecked'),
    // Shapes without a cap are compared through the underside, so a missing shape is not missing data.
    withoutData: Object.entries(answers)
      .filter(
        ([id, choice]) =>
          !isTestStep(id) &&
          id !== SHAPE &&
          choice !== 'unsure' &&
          !traits.some(({ questionId }) => questionId === id) &&
          !FIT_GROUPS.some((group) => candidate[group].includes(id)),
      )
      .map(([id]) => labels.stepName(id).toLowerCase()),
  };
}
