import { expect, it } from 'vitest';
import { convertLengths } from './units';

it.each([
  ['Under 5 cm', 'Under 2 in'],
  ['Cap 5 to 10 cm wide', 'Cap 2 to 4 in wide'],
  ['Over 20 cm', 'Over 8 in'],
  ['Wider than 6 cm', 'Wider than 2.5 in'],
  ['Stem 1.8 to 2.4 cm thick', 'Stem 0.75 to 1 in thick'],
  ['Bells of 1 cm', 'Bells of 0.5 in'],
  ['Wait 4 to 12 hours', 'Wait 4 to 12 hours'],
])('converts "%s"', (cm, inches) => {
  expect(convertLengths(cm, 'in', 'en')).toBe(inches);
});

it('uses the decimal comma in Spanish', () => {
  expect(convertLengths('De 2,5 a 6 cm', 'in', 'es')).toBe('De 1 a 2,5 in');
});

it('changes nothing in centimetres', () => {
  expect(convertLengths('De 2,5 a 6 cm', 'cm', 'es')).toBe('De 2,5 a 6 cm');
});
