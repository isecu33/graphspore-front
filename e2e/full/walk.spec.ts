import { es } from '../support/texts';
import { expect, test } from '../support/test';

/** What a typical find has to lead to, and the dangerous species that the result has to name with it. */
const FINDS = [
  { find: 'death cap', species: 'phal', danger: 'phal' },
  { find: 'bay bolete', species: 'badi', danger: 'luci' },
  { find: 'chanterelle', species: 'chan', danger: 'orel' },
  { find: 'morel', species: 'morc', danger: 'gyro' },
  { find: 'galerina', species: 'gale', danger: 'gale' },
  { find: 'field mushroom', species: 'camp', danger: 'phal' },
];

for (const { find, species, danger } of FINDS) {
  test(`a ${find} is among the candidates at the end of the field walk`, async ({ guide, page }) => {
    await guide.begin();
    const steps = await guide.walk(species);

    expect(steps.at(-1)).toBe('expert');
    expect(steps, 'the print is not asked in the field').not.toContain('spore');
    await expect(page.getByText(es.candidates.doNotEat.title)).toBeVisible();
    await expect(guide.candidate(species)).toBeVisible();
    await expect(page.getByRole('main')).toContainText(guide.species(danger).common);
  });
}
