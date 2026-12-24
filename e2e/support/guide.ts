import { expect, type Locator, type Page } from '@playwright/test';
import type { Action, Content, Question, RuleOutTest, Species } from '../../src/api';
import { es } from './texts';

export type OpenStep =
  | { kind: 'action'; id: string; step: Action }
  | { kind: 'question'; id: string; step: Question }
  | { kind: 'test'; id: string; step: RuleOutTest };

/** More steps than any mushroom needs. */
const MAX_STEPS = 60;

/** Reads the screens like a person: what is asked is what the page shows, never what the API says is next. */
export class Guide {
  constructor(
    readonly page: Page,
    readonly content: Content,
  ) {}

  get title(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }
  get continueButton(): Locator {
    const { continue: next, seeCandidates, saveAndGoBack } = es.guide;
    return this.page.getByRole('main').getByRole('button', {
      name: new RegExp(`^(${next}|${seeCandidates}|${saveAndGoBack})$`),
    });
  }
  tab(name: keyof typeof es.common.nav): Locator {
    return this.page.getByRole('navigation').getByRole('button', { name: es.common.nav[name], exact: true });
  }
  /** Chooses in one of the lists of the settings, which must be open. */
  async setting(label: string, value: string): Promise<void> {
    await this.page.getByRole('combobox', { name: label }).click();
    await this.page.getByRole('option', { name: value, exact: true }).click();
  }
  option(name: string): Locator {
    return this.page.getByRole('main').getByRole('radio', { name, exact: true });
  }
  species(id: string): Species {
    const found = this.content.species.find((species) => species.id === id);
    if (!found) throw new Error(`The API does not know the species ${id}`);
    return found;
  }
  question(id: string): Question {
    const found = this.content.questions.find((question) => question.id === id);
    if (!found) throw new Error(`The API does not know the question ${id}`);
    return found;
  }

  async begin(): Promise<void> {
    await this.page.goto('/');
    await this.page.getByRole('button', { name: es.start.begin }).click();
    await expect(this.title).not.toHaveText(es.common.appName);
  }
  /** A find with the first questions answered, to test a screen without walking to it. */
  async practice(id: string): Promise<void> {
    const example = this.content.practice.find((practice) => practice.id === id);
    if (!example) throw new Error(`The API does not know the example ${id}`);
    await this.page.goto('/');
    await this.page.getByRole('button', { name: es.start.practice }).click();
    await this.page.getByRole('button', { name: example.title }).click();
    await expect(this.title).not.toHaveText(es.common.appName);
  }

  /** The step on screen, or null after the last one. */
  async openStep(): Promise<OpenStep | null> {
    if (new URL(this.page.url()).pathname === '/candidates') return null;
    const title = await this.title.innerText();
    const action = this.content.actions.find((step) => step.title === title);
    if (action) return { kind: 'action', id: action.id, step: action };
    const question = this.content.questions.find((step) => step.title === title);
    if (question) return { kind: 'question', id: question.id, step: question };
    // Several tests share a title. The screen says which species each one tells apart.
    const tests = this.content.tests.filter((step) => step.title === title);
    const text = await this.page.getByRole('main').innerText();
    const shortName = (id: string) => this.species(id).common.split(',')[0] ?? '';
    const test = tests.find((step) => text.includes(`${shortName(step.speciesA)} · ${shortName(step.speciesB)}`));
    if (!test) throw new Error(`Unknown step on screen: ${title}`);
    return { kind: 'test', id: `t:${test.id}`, step: test };
  }

  /** Words of the option that somebody with a typical find of this species would choose. */
  typicalOption(speciesId: string, open: OpenStep): string {
    const { unsure, none } = es.common.choice;
    if (open.kind === 'action') throw new Error(`${open.id} asks nothing`);
    const label = (id: string | undefined) => open.step.choices.find((choice) => choice.id === id)?.label;
    if (open.kind === 'question') {
      const traits = this.species(speciesId).traits.find(({ questionId }) => questionId === open.id);
      return label(traits?.typical[0]) ?? unsure;
    }
    const { speciesA, speciesB } = open.step;
    return (speciesId === speciesA ? label('a') : speciesId === speciesB ? label('b') : undefined) ?? none;
  }

  /** Presses the main button and waits for another screen. */
  async goOn(): Promise<void> {
    // Two steps can have the same title, but never the same words on the whole screen.
    const before = await this.page.getByRole('main').innerText();
    await this.continueButton.click();
    await expect(async () => {
      expect(await this.page.getByRole('main').innerText()).not.toBe(before);
      await expect(this.continueButton.or(this.page.getByText(es.candidates.doNotEat.title)).first()).toBeVisible();
      await expect(this.page.getByRole('main').locator('[data-loading]')).toHaveCount(0);
    }).toPass({ intervals: [20, 50, 100] });
  }

  /** Does or answers the open step as with a typical find of this species. */
  async doStep(speciesId: string, open: OpenStep): Promise<void> {
    if (open.kind !== 'action') {
      const option = this.option(this.typicalOption(speciesId, open));
      await option.click();
      await expect(option).toBeChecked();
    }
    await this.goOn();
  }

  /** Goes on until the guide shows its result or the given step, and gives the steps it went through. */
  async walk(speciesId: string, until?: string): Promise<string[]> {
    const steps: string[] = [];
    for (let open = await this.openStep(); open && open.id !== until; open = await this.openStep()) {
      expect(steps, 'no step is asked twice').not.toContain(open.id);
      expect(steps.length, 'the guide ends').toBeLessThan(MAX_STEPS);
      steps.push(open.id);
      await this.doStep(speciesId, open);
    }
    return steps;
  }

  /** The sheet on top, by its title. */
  sheet(title: string): Locator {
    return this.page.getByRole('dialog', { name: title });
  }

  /** Card of a species in the list of candidates. */
  candidate(speciesId: string): Locator {
    return this.page.getByRole('article').filter({
      has: this.page.getByRole('heading', { level: 3, name: this.species(speciesId).common, exact: true }),
    });
  }
}
