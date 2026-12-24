import { Accordion, Box, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { useCatalog, type Candidate } from '@/api';
import { MediaView } from '@/features/media';
import { DangerBadge } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { FitSummary } from './FitSummary';
import { SpeciesSheet } from './SpeciesSheet';

const THUMB = 84;
const SECTIONS = ['pictures', 'sheet'];

/** One candidate. Danger, note and fit always show; pictures and data sheet open on demand. */
export function CandidateCard({ candidate, defaultOpened }: { candidate: Candidate; defaultOpened?: boolean }) {
  const { t } = useTranslation('candidates');
  const species = useCatalog().species(candidate.speciesId);
  const labels = useLabels();
  if (!species) return null;
  const { id, danger, note } = species;
  const otherName = labels.speciesOther(id);
  const mediaKey = `species/${id}`;
  return (
    <Paper component="article" p="md">
      <Stack gap="sm">
        <Group wrap="nowrap" align="flex-start" gap="md">
          <Box w={THUMB} h={THUMB} flex="none" bdrs="md" style={{ overflow: 'hidden' }}>
            <MediaView mediaKey={mediaKey} variant="thumb" />
          </Box>
          <Stack gap="xs" align="flex-start" miw={0}>
            <Title order={3}>{labels.species(id)}</Title>
            {otherName && <Text c="dimmed">{otherName}</Text>}
            <DangerBadge danger={danger} />
          </Stack>
        </Group>
        <FitSummary candidate={candidate} />
        <Text>{labels.text(note)}</Text>
        {!candidate.inRegion && <Text fw={500}>{t('notInRegion')}</Text>}
        <Accordion multiple defaultValue={defaultOpened ? SECTIONS : []}>
          <Accordion.Item value="pictures">
            <Accordion.Control>{t('pictures')}</Accordion.Control>
            <Accordion.Panel>
              <MediaView mediaKey={mediaKey} mode="both" />
            </Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="sheet">
            <Accordion.Control>{t('sheet.title')}</Accordion.Control>
            <Accordion.Panel>
              <SpeciesSheet candidate={candidate} species={species} />
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      </Stack>
    </Paper>
  );
}
