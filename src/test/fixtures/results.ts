import type { Candidate, Graph, Identification, Lookalike, Preview, SessionInput, StepRef } from '@/api';
import { content } from './content';

/** A fixed route through the fixture content. It is not the real logic, which lives in the API. */
export const ROUTE: readonly StepRef[] = [
  { kind: 'action', id: 'spot', stage: 'spot' },
  { kind: 'question', id: 'form', stage: 'spot' },
  { kind: 'question', id: 'under', stage: 'mirror' },
  { kind: 'action', id: 'dig', stage: 'pick' },
  { kind: 'question', id: 'gill', stage: 'pick' },
  { kind: 'question', id: 'base', stage: 'pick' },
  { kind: 'test', id: 't:camp-phal', stage: 'test' },
];
/** Asked at home only. */
const PRINT: StepRef = { kind: 'question', id: 'spore', stage: 'print' };
const END: StepRef = { kind: 'end', id: null, stage: 'expert' };

export const candidates: Candidate[] = [
  {
    speciesId: 'phal',
    score: 0.9,
    inRegion: true,
    fits: ['under', 'gill'],
    possible: [],
    conflicts: [],
    weakSupport: [],
    unchecked: ['base'],
  },
  {
    speciesId: 'camp',
    score: 0.6,
    inRegion: true,
    fits: ['under'],
    possible: [],
    conflicts: ['gill'],
    weakSupport: [],
    unchecked: ['base'],
  },
];
const MIN_ANSWERS = 3;
/** Questions about the cap and stem, which the fixture API drops for a mushroom that has neither. */
const ONLY_WITH_CAP = ['under', 'gill', 'base'];

function testResult(answers: SessionInput['answers']): Pick<Lookalike, 'outcome' | 'pointsTo'> {
  const choice = answers['t:camp-phal'];
  if (choice === undefined) return { outcome: 'pending', pointsTo: null };
  if (choice === 'a') return { outcome: 'pointsTo', pointsTo: 'camp' };
  if (choice === 'b') return { outcome: 'pointsTo', pointsTo: 'phal' };
  return { outcome: 'undecided', pointsTo: null };
}

export function identification({ answers: given, doneActions, settings }: SessionInput): Identification {
  const hasCap = (given.form ?? 'cap') === 'cap';
  const answers = Object.fromEntries(Object.entries(given).filter(([id]) => hasCap || !ONLY_WITH_CAP.includes(id)));
  const isDone = ({ kind, id }: StepRef) =>
    id !== null && (kind === 'action' ? doneActions.includes(id) : id in answers);
  const answeredCount = Object.keys(answers).length;
  const fieldStep = ROUTE.find((step) => !isDone(step));
  const enough = answeredCount >= MIN_ANSWERS;
  return {
    answers,
    droppedAnswers: Object.keys(given).filter((id) => !(id in answers)),
    testProgress: { asked: 't:camp-phal' in answers ? 1 : 0, max: 1 },
    next: fieldStep ?? (settings.atHome && !isDone(PRINT) ? PRINT : END),
    laterSteps: isDone(PRINT) ? [] : ['spore'],
    answeredCount,
    possibleCount: content.species.length,
    totalSpecies: content.species.length,
    candidates: enough ? candidates : [],
    stillPossibleDangers: [],
    lookalikes: enough
      ? [{ testId: 't:camp-phal', speciesA: 'camp', speciesB: 'phal', dangerous: true, ...testResult(answers) }]
      : [],
    mixups: enough
      ? [
          {
            mixupId: 'white-amanita-field-mushroom',
            stop: ['gill'],
            tests: [{ testId: 't:camp-phal', ...testResult(answers) }],
          },
        ]
      : [],
    warnings: answers.base === 'sac' ? [bagWarning] : [],
  };
}

export const bagWarning: Identification['warnings'][number] = {
  id: 'bag',
  severity: 'danger',
  title: 'A bag at the foot is a stop sign',
  text: 'This is a mark of the group that holds the death cap. Keep it apart from anything you might eat.',
  source: 'https://www.first-nature.com/fungi/amanita-phalloides.php',
};

export function preview(stepId: string, choice: string): Preview {
  const test = content.tests.find(({ id }) => `t:${id}` === stepId);
  return {
    warnings: stepId === 'base' && choice === 'sac' ? [bagWarning] : [],
    explanation: test
      ? { text: test.explanation, source: test.source, severity: choice === 'a' ? 'info' : 'danger' }
      : null,
  };
}

export function graph({ answers }: SessionInput): Graph {
  return {
    nodes: ROUTE.flatMap(({ kind, id, stage }) => {
      if (id === null || (kind !== 'question' && kind !== 'test')) return [];
      const choice = answers[id];
      if (choice === undefined) return [];
      const others =
        content.questions.find((question) => question.id === id)?.choices.filter((other) => other.id !== choice) ?? [];
      const deviations = others.map((other, index) => ({
        choice: other.id,
        leadSpeciesId: index === 0 ? 'phal' : 'camp',
        changesLead: index !== 0,
        newDangers: index === 0 ? [{ speciesId: 'phal', inRegion: true }] : [],
        weight: index === 0 ? 4 : 1,
      }));
      return [{ stepId: id, kind, stage, choice, deviations }];
    }),
    recheck: 'under' in answers ? [{ stepId: 'under', reason: 'mistakeWouldHideDanger', speciesId: 'phal' }] : [],
    candidates,
  };
}
