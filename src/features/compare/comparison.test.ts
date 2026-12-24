import { expect, it } from 'vitest';
import { content } from '@/test/fixtures/content';
import { canCompare, differencesAmong, firstPair, shadesOf } from './comparison';

const choicesOf = (id: string) => content.questions.find((question) => question.id === id)!.choices;
const gill = choicesOf('gill');

it('compares only where the content has something to say', () => {
  expect(canCompare(gill)).toBe(true);
  expect(canCompare(choicesOf('base'))).toBe(false);
});

it('starts with what was asked for and what it is mixed up with', () => {
  expect(firstPair(gill, ['white'])).toEqual(['white', 'pink']);
  expect(firstPair(gill, ['choc'])).toEqual(['choc', 'white']);
  expect(firstPair(gill, ['choc', 'pink'])).toEqual(['choc', 'pink']);
  expect(firstPair(gill, ['gone'])).toEqual(['white', 'pink']);
  expect(firstPair([], [])).toEqual([]);
});

it('gives only the differences between the choices that are there', () => {
  expect(differencesAmong(gill)).toHaveLength(1);
  expect(differencesAmong(gill.filter(({ id }) => id !== 'pink'))).toEqual([]);
});

it('uses the colour of the card without a range of shades', () => {
  expect(gill.map((choice) => shadesOf(choice).length)).toEqual([3, 1, 1]);
  expect(shadesOf(choicesOf('base')[0]!)).toEqual([]);
});
