import { Alert, Button, List, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { useCatalog } from '@/api';
import { canCompare, CompareButton, ComparePanel } from '@/features/compare';
import { useSpeciesText, WarningNote } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { AnswerComparison } from './AnswerComparison';
import type { OpenDeviation } from './DeviationDrawer';
import { useAnswerChange } from './useAnswerChange';

/** What another answer would change, and the way to look again or to take that answer. */
export function DeviationDetails({ stepId, deviation, onClose }: OpenDeviation & { onClose: () => void }) {
  const { t } = useTranslation(['graph', 'common']);
  const catalog = useCatalog();
  const labels = useLabels();
  const species = useSpeciesText();
  const { goTo, answer, pick, answers, identification } = useSession();
  const choices = catalog.choices(stepId, answers);
  const [compareAt, setCompareAt] = useState<readonly string[] | null>(null);
  const { change, error, retry } = useAnswerChange(stepId, deviation.choice);
  const lead = identification?.candidates[0]?.speciesId;
  const current = identification?.answers[stepId];
  const { choice, changesLead, leadSpeciesId, newDangers } = deviation;

  const leadText = () => {
    if (!leadSpeciesId) return t('lead.none');
    if (!changesLead) return t('lead.same');
    return t('lead.other', { name: species.withDanger(leadSpeciesId) });
  };

  return (
    <Stack>
      {current !== undefined && <AnswerComparison stepId={stepId} current={current} other={choice} />}
      {canCompare(choices) && (
        <CompareButton
          fullWidth
          onClick={() => {
            setCompareAt(current === undefined ? [choice] : [current, choice]);
          }}
        />
      )}
      <ComparePanel
        stepId={stepId}
        choices={choices}
        openAt={compareAt}
        picked={current ?? null}
        onChoose={(chosen) => {
          onClose();
          if (chosen === current) return;
          // The step shows the warnings about the new choice before it is saved.
          pick(stepId, chosen);
          goTo(stepId, { returnTo: 'graph' });
        }}
        onClose={() => {
          setCompareAt(null);
        }}
      />
      <Text>
        {lead && `${t('lead.now', { name: species.withDanger(lead) })} `}
        {leadText()}
      </Text>
      {newDangers.length > 0 && (
        <Alert color="danger" variant="light" title={t('newDangers')}>
          <List>
            {newDangers.map((item) => (
              <List.Item key={item.speciesId}>{species.withRegion(item)}</List.Item>
            ))}
          </List>
        </Alert>
      )}
      {/* The button below saves the answer without going through its step, so its warnings must be here. */}
      {change?.warnings.map(({ id, severity, title, text, source }) => (
        <WarningNote key={id} severity={severity} title={labels.text(title)} source={source}>
          {labels.text(text)}
        </WarningNote>
      ))}
      {change && change.dropped.length > 0 && (
        <Alert title={t('dropped')}>
          <List>
            {change.dropped.map((id) => (
              <List.Item key={id}>{labels.stepName(id)}</List.Item>
            ))}
          </List>
        </Alert>
      )}
      <Text>{labels.text(catalog.answerStep(stepId)?.step.instructions ?? '')}</Text>
      <Button
        variant="filled"
        fullWidth
        onClick={() => {
          onClose();
          goTo(stepId, { returnTo: 'graph' });
        }}
      >
        {t('lookAgain')}
      </Button>
      {error ? (
        <Alert title={t('changeUnchecked')}>
          <Button size="sm" onClick={retry}>
            {t('common:retry')}
          </Button>
        </Alert>
      ) : (
        <Button
          fullWidth
          loading={!change}
          onClick={() => {
            onClose();
            answer(stepId, choice, { returnTo: 'graph' });
          }}
        >
          {t('changeAnswer')}
        </Button>
      )}
    </Stack>
  );
}
