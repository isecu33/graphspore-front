import { Stack, Text } from '@mantine/core';
import { useCatalog, type Candidate } from '@/api';
import { MediaView } from '@/features/media';
import { useSpeciesText } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { CandidateFan } from '@/ui';

interface CandidateChooserProps {
  candidates: readonly Candidate[];
  value: string | null;
  onChange: (speciesId: string) => void;
}

/** Where the path ends: every candidate, one of which is compared with the answers above. */
export function CandidateChooser({ candidates, value, onChange }: CandidateChooserProps) {
  const { t } = useTranslation(['graph', 'results']);
  const catalog = useCatalog();
  const labels = useLabels();
  const { isPoisonous } = useSpeciesText();
  const noteOf = ({ speciesId, inRegion }: Candidate) => {
    const danger = catalog.species(speciesId)?.danger;
    const notes = [
      danger && isPoisonous(speciesId) ? labels.danger(danger) : null,
      inRegion ? null : t('results:notInRegion'),
    ];
    return notes.filter((note) => note !== null).join(', ') || undefined;
  };
  return (
    <Stack component="section" gap="sm" mt="calc(var(--mantine-spacing-lg) * -1)">
      <CandidateFan
        aria-label={t('candidates.label')}
        items={candidates.map((candidate) => ({
          id: candidate.speciesId,
          label: labels.speciesShort(candidate.speciesId),
          note: noteOf(candidate),
          media: <MediaView mediaKey={`species/${candidate.speciesId}`} variant="thumb" />,
          danger: isPoisonous(candidate.speciesId),
          weight: candidate.score,
        }))}
        value={value}
        onChange={onChange}
      />
      <Text size="sm" c="dimmed">
        {t('candidates.help')}
      </Text>
    </Stack>
  );
}
