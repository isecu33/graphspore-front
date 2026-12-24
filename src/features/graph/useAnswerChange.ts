import { useIdentify } from '@/api';
import { useSession } from '@/features/session';

/** Which other answers would stop applying if one answer changed. Nothing is saved. */
export function useAnswerChange(stepId: string, choice: string) {
  const { input, identification } = useSession();
  const { data, isPlaceholderData, error, refetch } = useIdentify({
    ...input,
    answers: { ...input.answers, [stepId]: choice },
  });
  const already = identification?.droppedAnswers ?? [];
  return {
    /** Undefined until the API has answered. */
    dropped:
      data && !isPlaceholderData
        ? data.droppedAnswers.filter((id) => id !== stepId && !already.includes(id))
        : undefined,
    error,
    retry: () => void refetch(),
  };
}
