import { Alert, Chip, Group, Stack, Text } from '@mantine/core';
import type { Choice } from '@/api';
import { PhotoExamples } from '@/features/media';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ColumnStrip, ShadeStrip } from '@/ui';
import { ChooseButton } from './ChooseButton';
import { differencesAmong, shadesOf } from './comparison';

/** Fewer than this compare nothing. */
const MIN_COMPARED = 2;

interface SideBySideProps {
  stepId: string;
  choices: readonly Choice[];
  /** Ids of the choices in the columns. */
  compared: string[];
  onComparedChange: (compared: string[]) => void;
  picked: string | null;
  onChoose: (choice: string) => void;
}

/** The photos of any choices next to each other, with what tells them apart above. */
export function SideBySide({ stepId, choices, compared, onComparedChange, picked, onChoose }: SideBySideProps) {
  const { t } = useTranslation('compare');
  const labels = useLabels();
  const name = (id: string) => labels.choice(stepId, id);
  const shown = choices.filter(({ id }) => compared.includes(id));
  const withShades = shown.some((choice) => shadesOf(choice).length > 0);
  return (
    <Stack>
      <div role="group" aria-label={t('pick')}>
        <Text c="dimmed" mb="xs">
          {t('pick')}
        </Text>
        <Chip.Group multiple value={compared} onChange={onComparedChange}>
          <Group gap="xs">
            {choices.map(({ id }) => (
              <Chip key={id} value={id}>
                {name(id)}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </div>
      {shown.length < MIN_COMPARED ? (
        <Alert role="status">{t('pickMore')}</Alert>
      ) : (
        <>
          {differencesAmong(shown).map(({ a, b, text }) => (
            <div key={`${a.id}-${b.id}`}>
              <Text fw={600}>{t('tellApart', { first: name(a.id), second: name(b.id) })}</Text>
              <Text>{labels.text(text)}</Text>
            </div>
          ))}
          <ColumnStrip
            columns={shown.map((choice) => ({
              id: choice.id,
              cells: [
                <Text key="name" fw={600} lh="xs">
                  {name(choice.id)}
                </Text>,
                ...(withShades
                  ? [
                      <ShadeStrip
                        key="shades"
                        shades={shadesOf(choice)}
                        label={t('shades', { choice: name(choice.id) })}
                      />,
                    ]
                  : []),
                <ChooseButton
                  key="choose"
                  name={name(choice.id)}
                  isPicked={choice.id === picked}
                  onClick={() => {
                    onChoose(choice.id);
                  }}
                />,
                <PhotoExamples
                  key="photos"
                  mediaKey={choice.mediaKey}
                  examplesKey={choice.examplesKey}
                  lookAt={choice.lookAt}
                />,
              ],
            }))}
          />
        </>
      )}
    </Stack>
  );
}
