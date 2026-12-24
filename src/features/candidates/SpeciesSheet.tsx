import { Accordion, List, Stack, Text, Title } from '@mantine/core';
import type { Candidate, Species } from '@/api';
import { SourceLinks, TraitTag } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { FactList, type Fact } from '@/ui';
import { useCandidateFacts } from './useCandidateFacts';

const withTag = (fact: Fact): Fact => ({ ...fact, tag: <TraitTag stepId={fact.id} /> });

/** Data sheet: what was determined, what is still to check, how it can vary and what it is like. */
export function SpeciesSheet({ candidate, species }: { candidate: Candidate; species: Species }) {
  const { t } = useTranslation('candidates');
  const labels = useLabels();
  const { determined, unchecked, withoutData } = useCandidateFacts(candidate);
  const { description, variations } = species.sheet;
  const describedParts = description.filter(({ text }) => text.trim() !== '');
  return (
    <Stack gap="sm">
      {species.synonyms.length > 0 && (
        <Text size="sm" c="dimmed">
          {t('sheet.synonyms', { names: species.synonyms.join(', ') })}
        </Text>
      )}
      <Title order={4}>{t('sheet.determined')}</Title>
      <FactList facts={determined.map(withTag)} />
      {withoutData.length > 0 && (
        <Text size="sm" c="dimmed">
          {t('sheet.withoutData', { names: withoutData.join(', ') })}
        </Text>
      )}
      <Accordion multiple>
        {unchecked.length > 0 && (
          <Accordion.Item value="unchecked">
            <Accordion.Control>{t('sheet.unchecked', { count: unchecked.length })}</Accordion.Control>
            <Accordion.Panel>
              <FactList facts={unchecked.map(withTag)} />
            </Accordion.Panel>
          </Accordion.Item>
        )}
        {variations.length > 0 && (
          <Accordion.Item value="variations">
            <Accordion.Control>{t('sheet.variations')}</Accordion.Control>
            <Accordion.Panel>
              <List>
                {variations.map((text) => (
                  <List.Item key={text}>{labels.text(text)}</List.Item>
                ))}
              </List>
            </Accordion.Panel>
          </Accordion.Item>
        )}
        {describedParts.length > 0 && (
          <Accordion.Item value="description">
            <Accordion.Control>{t('sheet.description')}</Accordion.Control>
            <Accordion.Panel>
              <FactList
                facts={describedParts.map(({ part, text }) => ({
                  id: part,
                  label: t(`part.${part}`),
                  value: labels.text(text),
                }))}
              />
            </Accordion.Panel>
          </Accordion.Item>
        )}
      </Accordion>
      <SourceLinks label={t('sheet.papers')} sources={species.papers} />
      <SourceLinks sources={species.sources} />
    </Stack>
  );
}
