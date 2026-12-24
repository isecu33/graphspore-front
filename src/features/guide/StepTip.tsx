import { Accordion, Stack, Text } from '@mantine/core';
import type { Question } from '@/api';
import { SourceLinks } from '@/features/results';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';

/** Help against a common mix-up. */
export function StepTip({ tip }: { tip: NonNullable<Question['tip']> }) {
  const { t } = useTranslation('guide');
  const labels = useLabels();
  return (
    <Accordion>
      <Accordion.Item value="tip">
        <Accordion.Control>{t('tip.title')}</Accordion.Control>
        <Accordion.Panel>
          <Stack gap="sm">
            <Text>{labels.text(tip.trick)}</Text>
            <Text>
              <Text span inherit fw={600}>
                {t('tip.caution')}
              </Text>{' '}
              {labels.text(tip.caution)}
            </Text>
            <SourceLinks sources={tip.sources} />
          </Stack>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}
