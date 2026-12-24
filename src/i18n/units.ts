import type { AppLanguage } from './resources';

export type LengthUnit = 'cm' | 'in';

const CM_PER_INCH = 2.54;
/** Finer steps for small sizes, where half an inch would be a big change. */
const steps = [
  { below: 5, step: 0.25 },
  { below: 10, step: 0.5 },
  { below: Infinity, step: 1 },
];

function toInches(cm: number): number {
  const step = steps.find(({ below }) => cm < below)?.step ?? 1;
  return Math.max(step, Math.round(cm / CM_PER_INCH / step) * step);
}

const NUMBER = String.raw`\d+(?:[.,]\d+)?`;
const LENGTHS = new RegExp(String.raw`(${NUMBER})(?:( a | to | y | and | o | or |-|–)(${NUMBER}))?\s?cm\b`, 'g');

/** The API writes sizes in centimetres, such as "5 to 10 cm". This rewrites them in inches when asked. */
export function convertLengths(text: string, unit: LengthUnit, language: AppLanguage): string {
  if (unit === 'cm') return text;
  const convert = (value: string) => {
    const inches = String(toInches(Number(value.replace(',', '.'))));
    return language === 'es' ? inches.replace('.', ',') : inches;
  };
  return text.replace(LENGTHS, (_match, from: string, joiner?: string, to?: string) =>
    joiner && to ? `${convert(from)}${joiner}${convert(to)} in` : `${convert(from)} in`,
  );
}
