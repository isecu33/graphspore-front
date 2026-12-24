import { useCatalog } from '@/api';
import { useHasMedia } from '@/features/media';

export type AnswerMedia =
  { kind: 'media'; mediaKey: string; lookAt: string | null } | { kind: 'swatch'; colour: string };

/** What can be shown for an answer, or null for "not sure" and answers that only have words. */
export function useAnswerMedia(): (stepId: string, choiceId: string) => AnswerMedia | null {
  const catalog = useCatalog();
  const hasMedia = useHasMedia();
  return (stepId, choiceId) => {
    const choice = catalog.answerStep(stepId)?.step.choices.find(({ id }) => id === choiceId);
    if (!choice) return null;
    if (hasMedia(choice.mediaKey)) return { kind: 'media', mediaKey: choice.mediaKey, lookAt: choice.lookAt };
    return choice.swatch ? { kind: 'swatch', colour: choice.swatch } : null;
  };
}
