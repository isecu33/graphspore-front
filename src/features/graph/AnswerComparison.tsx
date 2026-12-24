import { Box, SimpleGrid, Text } from '@mantine/core';
import { MediaModeControl } from '@/features/media';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { AnswerPicture } from './AnswerPicture';
import { useAnswerMedia } from './useAnswerMedia';

const PICTURE_HEIGHT = 150;

/** The given answer beside another one. */
export function AnswerComparison({ stepId, current, other }: { stepId: string; current: string; other: string }) {
  const { t } = useTranslation('graph');
  const labels = useLabels();
  const mediaOf = useAnswerMedia();
  const sides = [
    { id: 'current', choice: current, title: t('yourAnswer'), media: mediaOf(stepId, current) },
    { id: 'other', choice: other, title: t('otherAnswer'), media: mediaOf(stepId, other) },
  ];
  const keys = sides.flatMap(({ media }) => (media?.kind === 'media' ? [media.mediaKey] : []));
  return (
    <>
      <MediaModeControl mediaKeys={keys} />
      <SimpleGrid cols={2} spacing="sm">
        {sides.map(({ id, choice, title, media }) => (
          <div key={id}>
            <Text size="sm" c="dimmed">
              {title}
            </Text>
            {media && (
              <Box h={PICTURE_HEIGHT} my="xs" bdrs="lg" style={{ overflow: 'hidden' }}>
                <AnswerPicture media={media} />
              </Box>
            )}
            <Text fw={500}>{labels.choice(stepId, choice)}</Text>
          </div>
        ))}
      </SimpleGrid>
    </>
  );
}
