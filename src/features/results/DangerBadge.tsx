import { Badge } from '@mantine/core';
import type { Danger } from '@/api';
import { useLabels } from '@/features/session';
import { isPoisonous } from './danger';

export function DangerBadge({ danger }: { danger: Danger }) {
  const labels = useLabels();
  return (
    <Badge {...(isPoisonous(danger) ? { color: 'danger', variant: 'filled' } : { variant: 'light' })}>
      {labels.danger(danger)}
    </Badge>
  );
}
