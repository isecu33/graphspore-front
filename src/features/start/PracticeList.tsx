import { Accordion, Button, Stack } from '@mantine/core';
import { useCatalog } from '@/api';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Finds to practise with. They take the place of the mushroom that is open, which can be brought back. */
export function PracticeList() {
  const { t } = useTranslation('start');
  const { content } = useCatalog();
  const { startPractice } = useSession();
  return (
    <Accordion>
      <Accordion.Item value="practice">
        <Accordion.Control>{t('practice')}</Accordion.Control>
        <Accordion.Panel>
          <Stack gap="sm">
            {content.practice.map((practice) => (
              <Button
                key={practice.id}
                fullWidth
                justify="start"
                onClick={() => {
                  startPractice(practice);
                }}
              >
                {practice.title}
              </Button>
            ))}
          </Stack>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}
