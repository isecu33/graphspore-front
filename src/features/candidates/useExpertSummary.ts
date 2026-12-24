import { useCatalog, type Candidate } from '@/api';
import { resultState, useSpeciesText } from '@/features/results';
import { useLabels, useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { allTests } from './testResults';
import { useAnsweredStepName } from './useAnsweredStep';
import { useMixupNames } from './useMixupNames';

/** Plain text for an expert: the answers, and everything dangerous or unfinished that the screen shows. */
export function useExpertSummary(): string {
  const { t } = useTranslation('candidates');
  const catalog = useCatalog();
  const labels = useLabels();
  const species = useSpeciesText();
  const stepName = useAnsweredStepName();
  const namesOf = useMixupNames();
  const { identification, path, settings } = useSession();
  if (!identification) return '';

  const { answers, candidates, stillPossibleDangers, mixups, warnings } = identification;
  const state = resultState(identification);
  const tests = allTests(identification);
  // An expert may know either name.
  const bothNames = (candidate: Candidate) =>
    [labels.speciesOther(candidate.speciesId), species.withRegion(candidate)].filter(Boolean).join(' = ');
  const block = (title: string, lines: readonly string[]) =>
    lines.length ? [[title, ...lines.map((line) => `- ${line}`)].join('\n')] : [];

  const answerLines = path.flatMap(({ kind, id }) => {
    const choice = answers[id];
    return kind === 'answer' && choice !== undefined ? [`${labels.stepName(id)}: ${labels.choice(id, choice)}`] : [];
  });
  const testLines = (wanted: 'pending' | 'atHome' | 'done') =>
    tests.flatMap((test) => {
      const known = catalog.test(test.testId);
      const isPending = test.outcome === 'pending';
      if (!known || wanted !== (isPending ? (known.stage === 'print' ? 'atHome' : 'pending') : 'done')) return [];
      const line = t('summary.test', {
        test: known.name,
        first: labels.species(known.speciesA),
        second: labels.species(known.speciesB),
      });
      if (isPending) return [line];
      const result =
        test.pointsTo === null
          ? t('test.undecided')
          : test.outcome === 'weakClue'
            ? t('test.weakClue', { name: species.withDanger(test.pointsTo) })
            : t('summary.pointsTo', { name: species.withDanger(test.pointsTo) });
      return [`${line}: ${result}`];
    });
  const stopLines = mixups.flatMap(({ mixupId, stop }) => {
    const names = namesOf(mixupId);
    if (!names || !stop.length) return [];
    return [t('summary.stop', { names: names.lookalikes.join(', '), steps: stop.map(stepName).join(', ') })];
  });

  return [
    t('summary.title'),
    t('summary.region', { region: catalog.regionName(settings.region) }),
    ...block(t('summary.answers'), answerLines),
    ...block(
      t('summary.candidates'),
      state === 'some'
        ? candidates.map(bothNames)
        : [state === 'none' ? t('summary.noCandidates') : t('empty.tooFew.title')],
    ),
    ...block(t('summary.stillPossible'), stillPossibleDangers.map(bothNames)),
    ...block(t('summary.stops'), stopLines),
    ...block(t('summary.results'), testLines('done')),
    ...block(t('summary.pending'), testLines('pending')),
    ...block(t('summary.atHome'), testLines('atHome')),
    ...block(
      t('summary.warnings'),
      warnings.map(({ title }) => title),
    ),
  ].join('\n\n');
}
