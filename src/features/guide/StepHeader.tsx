import { Text } from '@mantine/core';
import { useCatalog } from '@/api';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Stage of the step, and how many species are still possible once an answer has ruled some out. */
export function StepHeader({ stage }: { stage: string }) {
  const { t } = useTranslation();
  const { identification } = useSession();
  const total = useCatalog().content.species.length;
  const possible = identification?.possibleCount ?? total;
  return (
    <>
      <Text span inherit fw={600} c="var(--mantine-color-text)">
        {stage}
      </Text>
      {possible < total && (
        <Text span inherit ta="right">
          {t('notRuledOut', { possible, total })}
        </Text>
      )}
    </>
  );
}
