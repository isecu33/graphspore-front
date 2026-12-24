import { usePreview, type Preview } from '@/api';
import { useSession } from '@/features/session';

export interface Warnings {
  /** What the API says about the picked choice. Undefined until it is known. */
  preview: Preview | undefined;
  isEmpty: boolean;
  isLoading: boolean;
  isError: boolean;
  retry: () => void;
}

/** What to know about a choice before it is saved. */
export function useWarnings(stepId: string, choice: string | null): Warnings {
  const { input } = useSession();
  const { data, isError, isFetching, refetch } = usePreview(input, stepId, choice);
  return {
    preview: data,
    isEmpty: !data || (data.warnings.length === 0 && !data.explanation),
    isLoading: choice !== null && isFetching && !data,
    isError: isError && !isFetching,
    retry: () => void refetch(),
  };
}
