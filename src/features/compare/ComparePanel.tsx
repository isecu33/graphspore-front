import { SegmentedControl, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { useCatalog, type Choice } from '@/api';
import { useLabels } from '@/features/session';
import { useTranslation } from '@/i18n';
import { Sheet } from '@/ui';
import { ChoiceExamples } from './ChoiceExamples';
import { firstPair } from './comparison';
import { SideBySide } from './SideBySide';

interface ComparePanelProps {
  stepId: string;
  /** The choices that apply to this mushroom. */
  choices: readonly Choice[];
  /** Null while closed. One id opens the panel at that choice, more of them side by side. */
  openAt: readonly string[] | null;
  /** The answer the person has now. */
  picked: string | null;
  /** Selects a choice. The panel closes itself. */
  onChoose: (choice: string) => void;
  onClose: () => void;
}
type View = 'single' | 'side';

function Comparison({
  stepId,
  choices,
  openAt,
  picked,
  onChoose,
}: Omit<ComparePanelProps, 'openAt' | 'onClose'> & { openAt: readonly string[] }) {
  const { t } = useTranslation('compare');
  const labels = useLabels();
  const title = useCatalog().answerStep(stepId)?.step.title ?? '';
  // Read once, when the panel opens.
  const [view, setView] = useState<View>(openAt.length > 1 ? 'side' : 'single');
  const [compared, setCompared] = useState(() => firstPair(choices, openAt.length > 0 || !picked ? openAt : [picked]));
  const [startAt, setStartAt] = useState(openAt[0] ?? null);
  return (
    <Stack>
      <Text c="dimmed">{labels.text(title)}</Text>
      <SegmentedControl<View>
        aria-label={t('view.label')}
        value={view}
        onChange={(next) => {
          setStartAt(null);
          setView(next);
        }}
        data={[
          { value: 'single', label: t('view.single') },
          { value: 'side', label: t('view.side') },
        ]}
      />
      {view === 'side' ? (
        <SideBySide
          stepId={stepId}
          choices={choices}
          compared={compared}
          onComparedChange={setCompared}
          picked={picked}
          onChoose={onChoose}
        />
      ) : (
        choices.map((choice) => (
          <ChoiceExamples
            key={choice.id}
            stepId={stepId}
            choice={choice}
            choices={choices}
            isPicked={choice.id === picked}
            startsHere={choice.id === startAt}
            onChoose={onChoose}
            onCompare={(other) => {
              setCompared([choice.id, other]);
              setView('side');
            }}
          />
        ))
      )}
    </Stack>
  );
}

/** Every choice of a step with its description, shades, many examples and how to tell it from the others. */
export function ComparePanel({ openAt, onClose, onChoose, ...props }: ComparePanelProps) {
  const { t } = useTranslation(['compare', 'common']);
  return (
    <Sheet fullHeight opened={openAt !== null} onClose={onClose} title={t('open')} closeLabel={t('common:close')}>
      <Comparison
        {...props}
        openAt={openAt ?? []}
        onChoose={(choice) => {
          onClose();
          onChoose(choice);
        }}
      />
    </Sheet>
  );
}
