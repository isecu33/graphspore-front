import { Accordion, List, Stack, Text } from '@mantine/core';
import { useCatalog } from '@/api';
import { ExternalLinks } from '@/features/offline';
import { SourceLinks } from '@/features/results';
import { useLabels, useSettings } from '@/features/session';
import { useTranslation } from '@/i18n';

const FOLK_TEST = 'folk-test';
const ADVICE = ['photo-only', FOLK_TEST, 'cook-it-out'];

/** What holds for every mushroom: false beliefs, limits of the app and videos to practise. */
export function GeneralAdvice() {
  const { t } = useTranslation(['candidates', 'common']);
  const { advice, content } = useCatalog();
  const labels = useLabels();
  const { language } = useSettings();
  // There are few videos, so the Spanish app offers the English ones too.
  const videos = content.videos.filter((video) => language === 'es' || video.language === language);
  return (
    <Accordion>
      {ADVICE.map((id) => {
        const item = advice(id);
        if (!item) return null;
        return (
          <Accordion.Item key={id} value={id}>
            <Accordion.Control>{item.title}</Accordion.Control>
            <Accordion.Panel>
              <Stack gap="sm">
                <Text>{labels.text(item.text)}</Text>
                {id === FOLK_TEST && (
                  <List spacing="xs">
                    {content.folkTests.map(({ text, source }) => (
                      <List.Item key={text}>
                        {text}
                        <SourceLinks label={t('common:source')} sources={[source]} />
                      </List.Item>
                    ))}
                  </List>
                )}
                <SourceLinks sources={item.sources} />
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        );
      })}
      {videos.length > 0 && (
        <Accordion.Item value="videos">
          <Accordion.Control>{t('videos.title')}</Accordion.Control>
          <Accordion.Panel>
            <Text mb="sm">{t('videos.text')}</Text>
            <ExternalLinks links={videos} />
          </Accordion.Panel>
        </Accordion.Item>
      )}
    </Accordion>
  );
}
