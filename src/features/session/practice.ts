import { type Catalog, type Practice, type Stage } from '@/api';
import type { VisitedStep } from './state';

/** A practice find has already been looked at up to here. */
const DONE_STAGES: readonly Stage[] = ['spot', 'around', 'mirror', 'pick'];

/** The path a person would have walked to give these answers. */
export function practicePath(
  practice: Practice,
  { content }: Catalog,
): { doneActions: string[]; history: VisitedStep[] } {
  const history = DONE_STAGES.flatMap((stage): VisitedStep[] => [
    ...content.actions.filter((action) => action.stage === stage).map(({ id }) => ({ kind: 'action' as const, id })),
    ...content.questions
      .filter((question) => question.stage === stage && question.id in practice.answers)
      .map(({ id }) => ({ kind: 'answer' as const, id })),
  ]);
  return { doneActions: history.filter(({ kind }) => kind === 'action').map(({ id }) => id), history };
}
