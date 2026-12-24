import { Accordion, Button, Paper, Stack, Text, Title } from '@mantine/core';
import type { Content, EmergencyContact } from '@/api';
import { SourceLinks } from '@/features/results';
import { useSettings } from '@/features/session';
import { useTranslation } from '@/i18n';

const ANYWHERE = 'any';
const telephone = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

function ContactCard({ contact }: { contact: EmergencyContact }) {
  const { t } = useTranslation();
  const { place, name, phone, source } = contact;
  return (
    <Paper p="md">
      <Stack gap="xs">
        <div>
          <Text fw={600}>{place}</Text>
          <Text size="sm" c="dimmed">
            {name}
          </Text>
        </div>
        <Button
          component="a"
          href={telephone(phone)}
          variant="filled"
          fullWidth
          aria-label={t('emergency.callName', { phone, name, place })}
        >
          {t('emergency.call', { phone })}
        </Button>
        <SourceLinks label={t('source')} sources={[source]} />
      </Stack>
    </Paper>
  );
}

/** The part of the content that the numbers need. */
export type EmergencyNumbers = Pick<Content, 'emergency' | 'regions'>;

function RegionContacts({ regions, numbers }: { regions: readonly string[]; numbers: EmergencyNumbers }) {
  return regions.map((region) => (
    <Stack key={region} gap="sm">
      <Title order={3}>{numbers.regions.find(({ id }) => id === region)?.name}</Title>
      {numbers.emergency
        .filter((contact) => contact.region === region)
        .map((contact) => (
          <ContactCard key={`${contact.place}${contact.phone}`} contact={contact} />
        ))}
    </Stack>
  ));
}

/** Numbers of the chosen region first and the others behind a fold, or all of them when no region is chosen. */
export function EmergencyContacts({ numbers }: { numbers: EmergencyNumbers }) {
  const { t } = useTranslation();
  const { region } = useSettings();
  const regions = [...new Set(numbers.emergency.map((contact) => contact.region))];
  if (region === ANYWHERE) return <RegionContacts regions={regions} numbers={numbers} />;
  const others = regions.filter((id) => id !== region);
  return (
    <>
      {regions.includes(region) ? (
        <RegionContacts regions={[region]} numbers={numbers} />
      ) : (
        <Text>{t('emergency.missing')}</Text>
      )}
      {others.length > 0 && (
        <Accordion>
          <Accordion.Item value="others">
            <Accordion.Control>{t('emergency.otherPlaces')}</Accordion.Control>
            <Accordion.Panel>
              <Stack>
                <RegionContacts regions={others} numbers={numbers} />
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>
      )}
    </>
  );
}
