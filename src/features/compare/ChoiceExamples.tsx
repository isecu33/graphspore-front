import { Badge, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { useEffect, useRef, useState } from 'react';
import type { Choice } from '@/api';
import { MediaView, useMediaKinds } from '@/features/media';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ShadeStrip } from '@/ui';
import { ChooseButton } from './ChooseButton';
import { shadesOf } from './comparison';

const PICTURE_HEIGHT = 'min(40dvh, 300px)';

interface ChoiceExamplesProps {
  stepId: string;
  choice: Choice;
  /** All the choices that apply. A mix-up with any other one is left out. */
  choices: readonly Choice[];
  isPicked: boolean;
  /** Brings this choice into view when the panel opens. */
  startsHere: boolean;
  onChoose: (choice: string) => void;
  onCompare: (other: string) => void;
}

/** Everything that helps to recognise one choice. */
export function ChoiceExamples({
  stepId,
  choice,
  choices,
  isPicked,
  startsHere,
  onChoose,
  onCompare,
}: ChoiceExamplesProps) {
  const { t } = useTranslation('compare');
  const labels = useLabels();
  const { id, hint, detail, mediaKey, examplesKey, lookAt } = choice;
  const kinds = useMediaKinds()(mediaKey, examplesKey);
  const [showsModel, setShowsModel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (startsHere) ref.current?.scrollIntoView({ block: 'start' });
  }, [startsHere]);

  const name = labels.choice(stepId, id);
  const shades = shadesOf(choice);
  const mixedUp = choice.confusedWith.filter((other) => choices.some((known) => known.id === other.choice));
  return (
    <Paper component="section" ref={ref} p="md" aria-label={name} style={{ scrollMarginTop: 72 }}>
      <Stack gap="sm">
        <div>
          <Group justify="space-between" gap="xs">
            <Title order={3}>{name}</Title>
            {isPicked && <Badge>{t('yourAnswer')}</Badge>}
          </Group>
          {hint && <Text c="dimmed">{labels.text(hint)}</Text>}
        </div>
        {detail && <Text>{labels.text(detail)}</Text>}
        {shades.length > 0 && <ShadeStrip shades={shades} label={t('shades', { choice: name })} />}
        {/* One model at a time and only when asked for: a phone can draw few of them. */}
        {(kinds.photo || showsModel) && (
          <MediaView
            mediaKey={mediaKey}
            examplesKey={examplesKey}
            lookAt={lookAt}
            mode={showsModel ? '3d' : 'photo'}
            height={PICTURE_HEIGHT}
          />
        )}
        {kinds.model && (
          <Button
            size="md"
            onClick={() => {
              setShowsModel(!showsModel);
            }}
          >
            {showsModel ? (kinds.photo ? t('showPhotos') : t('hideModel')) : t('showModel')}
          </Button>
        )}
        {mixedUp.map((other) => {
          const otherName = labels.choice(stepId, other.choice);
          return (
            <div key={other.choice}>
              <Text fw={600}>{t('tellFrom', { choice: otherName })}</Text>
              <Text>{labels.text(other.difference)}</Text>
              <Button
                size="sm"
                mt="xs"
                aria-label={t('compareWithNamed', { choice: otherName })}
                onClick={() => {
                  onCompare(other.choice);
                }}
              >
                {t('compareWith')}
              </Button>
            </div>
          );
        })}
        <ChooseButton
          name={name}
          isPicked={isPicked}
          onClick={() => {
            onChoose(id);
          }}
        />
      </Stack>
    </Paper>
  );
}
