import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Smallest side of anything to press, in CSS pixels. */
const TAP_SIZE = 44;
const COLOR_SCHEMES = ['light', 'dark'] as const;

/** Everything to press that is smaller than a finger. Links inside a sentence are as high as its lines. */
const smallTargets = (page: Page) =>
  page.evaluate((min) => {
    // What an open sheet covers cannot be pressed.
    const screen = [...document.querySelectorAll('[role="dialog"]')].at(-1) ?? document;
    const targets = screen.querySelectorAll<HTMLElement>(
      'button, a[href], input, summary, [role="button"], [role="radio"], [role="switch"], [role="combobox"]',
    );
    const isShown = (element: HTMLElement) =>
      element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !element.closest('[inert]');
    /** A press on the label counts too. */
    const areas = (element: HTMLElement) => [
      element,
      ...(element instanceof HTMLInputElement ? [...(element.labels ?? [])] : []),
    ];
    return [...targets].flatMap((element) => {
      if (element.matches('a') && getComputedStyle(element).display === 'inline') return [];
      const boxes = areas(element)
        .filter(isShown)
        .map((area) => area.getBoundingClientRect())
        .filter(({ width, height }) => width > 1 && height > 1);
      // Half a pixel less is only rounding.
      if (boxes.length === 0 || boxes.some(({ width, height }) => Math.min(width, height) >= min - 0.5)) return [];
      const [{ width, height } = { width: 0, height: 0 }] = boxes;
      const name = element.getAttribute('aria-label') ?? element.textContent;
      return [`${element.tagName.toLowerCase()} "${name.trim()}" ${Math.round(width)}x${Math.round(height)}`];
    });
  }, TAP_SIZE);

const seriousViolations = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations
    .filter(({ impact }) => impact === 'serious' || impact === 'critical')
    .map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`);
};

/** Fits the width of the phone, with everything large enough to press. Goes on after a fault, to tell all at once. */
export async function expectFits(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect.soft(overflow, 'scrolls sideways').toBeLessThanOrEqual(0);
  expect.soft(await smallTargets(page), 'too small to press').toEqual([]);
}

/** Halfway between two colours anything looks hard to read. */
const transitionsEnd = (page: Page) =>
  page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const transitions = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
    await Promise.allSettled(transitions.map(({ finished }) => finished));
  });

/** No serious fault that axe can find, by day and by night. */
export async function expectAccessible(page: Page): Promise<void> {
  for (const colorScheme of COLOR_SCHEMES) {
    await page.emulateMedia({ colorScheme });
    await transitionsEnd(page);
    expect.soft(await seriousViolations(page), `accessibility, ${colorScheme}`).toEqual([]);
  }
}
