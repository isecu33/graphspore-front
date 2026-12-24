import type { Action, Advice, Answers, Choice, Content, Mixup, Question, RuleOutTest, Species, Stage } from './types';

const TEST_PREFIX = 't:';
/** Answers name a rule-out test as "t:<id>", so that it is not confused with a question. */
export const testStepId = (testId: string) => (testId.startsWith(TEST_PREFIX) ? testId : TEST_PREFIX + testId);
export const isTestStep = (stepId: string) => stepId.startsWith(TEST_PREFIX);

export type AnswerStep =
  { kind: 'question'; stepId: string; step: Question } | { kind: 'test'; stepId: string; step: RuleOutTest };

export interface Catalog {
  content: Content;
  question: (id: string) => Question | undefined;
  /** Accepts the id with or without "t:". */
  test: (id: string) => RuleOutTest | undefined;
  /** The question or test that an answer belongs to. */
  answerStep: (stepId: string) => AnswerStep | undefined;
  /**
   * Choices to offer for a step, given the answers so far. "Not sure" and "none of these" are not in it: every
   * step takes the first and every test the second.
   */
  choices: (stepId: string, answers: Answers) => readonly Choice[];
  action: (id: string) => Action | undefined;
  species: (id: string) => Species | undefined;
  mixup: (id: string) => Mixup | undefined;
  advice: (id: string) => Advice | undefined;
  stageName: (id: Stage) => string;
  regionName: (id: string) => string;
}

const byId = <Item extends { id: string }>(items: readonly Item[]) => new Map(items.map((item) => [item.id, item]));

export function createCatalog(content: Content): Catalog {
  const questions = byId(content.questions);
  const tests = new Map(content.tests.map((test) => [testStepId(test.id), test]));
  const actions = byId(content.actions);
  const species = byId(content.species);
  const mixups = byId(content.mixups);
  const advice = byId(content.advice);
  const stages = byId(content.stages);
  const regions = byId(content.regions);
  const question = (id: string) => questions.get(id);
  const test = (id: string) => tests.get(testStepId(id));
  const answerStep = (stepId: string): AnswerStep | undefined => {
    if (isTestStep(stepId)) {
      const step = test(stepId);
      return step && { kind: 'test', stepId, step };
    }
    const step = question(stepId);
    return step && { kind: 'question', stepId, step };
  };

  return {
    content,
    question,
    test,
    answerStep,
    choices: (stepId, answers) =>
      answerStep(stepId)?.step.choices.filter(({ onlyIf }) =>
        Object.entries(onlyIf ?? {}).every(([id, allowed]) => {
          const given = answers[id];
          return given === undefined || allowed.includes(given);
        }),
      ) ?? [],
    action: (id) => actions.get(id),
    species: (id) => species.get(id),
    mixup: (id) => mixups.get(id),
    advice: (id) => advice.get(id),
    stageName: (id) => stages.get(id)?.name ?? '',
    regionName: (id) => regions.get(id)?.name ?? '',
  };
}
