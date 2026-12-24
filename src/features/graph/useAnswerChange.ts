import { useIdentify } from '@/api';
import { useSession } from '@/features/session';

/** What one other answer would change: which answers stop applying and which warnings are new. Nothing is saved. */
export function useAnswerChange(stepId: string, choice: string) {
  const { input, identification } = useSession();
  const { data, isPlaceholderData, error, refetch } = useIdentify({
    ...input,
    answers: { ...input.answers, [stepId]: choice },
  });
  const alreadyDropped = identification?.droppedAnswers ?? [];
  const alreadyWarned = identification?.warnings.map(({ id }) => id) ?? [];
  return {
    /** Undefined until the API has answered. */
    change:
      data && !isPlaceholderData
        ? {
            dropped: data.droppedAnswers.filter((id) => id !== stepId && !alreadyDropped.includes(id)),
            warnings: data.warnings.filter(({ id }) => !alreadyWarned.includes(id)),
          }
        : undefined,
    error,
    retry: () => void refetch(),
  };
}
