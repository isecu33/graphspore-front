import { Alert, Button, Stack, Text, type ButtonProps } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { useCatalog } from '@/api';
import { SourceLinks } from '@/features/results';
import { useTranslation } from '@/i18n';
import { Sheet } from '@/ui';
import { EmergencyContacts } from './EmergencyContacts';

const ADVICE_ID = 'already-eaten';

/** Button that opens what to do when someone has already eaten the mushroom. It stands on several screens. */
export function EmergencyButton(props: ButtonProps) {
  const { t } = useTranslation();
  const [opened, { open, close }] = useDisclosure(false);
  const { advice: adviceOf, content } = useCatalog();
  const advice = adviceOf(ADVICE_ID);
  return (
    <>
      <Button {...props} onClick={open}>
        {t('emergency.open')}
      </Button>
      <Sheet opened={opened} onClose={close} title={t('emergency.title')} closeLabel={t('close')}>
        <Stack>
          {/* These words must never be missing, whatever the API sends. */}
          <Alert color="danger" variant="filled">
            {t('emergency.text')}
          </Alert>
          <EmergencyContacts numbers={content} />
          {advice && (
            <>
              <Text>{advice.text}</Text>
              <SourceLinks sources={advice.sources} />
            </>
          )}
        </Stack>
      </Sheet>
    </>
  );
}
