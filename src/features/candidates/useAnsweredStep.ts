import { useLabels, useSession } from '@/features/session';

/** Shapes without a cap also settle what is underneath. */
export const SHAPE = 'form';

/** Names a step that matched, or the shape when the API took the answer from the shape and not from the person. */
export function useAnsweredStepName(): (stepId: string) => string {
  const labels = useLabels();
  const { answers, identification } = useSession();
  return (stepId) =>
    labels.stepName(answers[stepId] === identification?.answers[stepId] ? stepId : SHAPE).toLowerCase();
}
