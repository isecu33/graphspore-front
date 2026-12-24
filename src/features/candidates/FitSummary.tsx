import { Progress, Text } from '@mantine/core';
import type { Candidate } from '@/api';
import { useTranslation } from '@/i18n';
import { FIT_GROUPS, type FitGroup } from './useCandidateFacts';

/** Unchecked answers are the empty part of the bar. A conflict is no danger, so it is not red. */
const BAR: readonly { group: FitGroup; color: string; opacity: number }[] = [
  { group: 'fits', color: 'accent', opacity: 1 },
  { group: 'possible', color: 'accent', opacity: 0.5 },
  { group: 'weakSupport', color: 'accent', opacity: 0.5 },
  { group: 'conflicts', color: 'var(--mantine-color-dimmed)', opacity: 1 },
];
const ALWAYS_COUNTED: readonly FitGroup[] = ['fits', 'conflicts'];

/** How much of what the person saw fits one candidate, as a bar and in words. */
export function FitSummary({ candidate }: { candidate: Candidate }) {
  const { t } = useTranslation('candidates');
  const total = FIT_GROUPS.reduce((sum, group) => sum + candidate[group].length, 0);
  return (
    <div>
      {total > 0 && (
        <Progress.Root aria-hidden mb="xs">
          {BAR.map(({ group, color, opacity }) => (
            <Progress.Section
              key={group}
              value={(100 * candidate[group].length) / total}
              color={color}
              opacity={opacity}
            />
          ))}
        </Progress.Root>
      )}
      <Text size="sm" c="dimmed">
        {FIT_GROUPS.filter((group) => ALWAYS_COUNTED.includes(group) || candidate[group].length > 0)
          .map((group) => t('fit.count', { label: t(`fit.${group}`), count: candidate[group].length }))
          .join(' ')}
      </Text>
    </div>
  );
}
