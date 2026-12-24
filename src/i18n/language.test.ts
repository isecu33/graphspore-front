import { expect, it } from 'vitest';
import { detectLanguage } from './language';

it('takes the first language that the app has', () => {
  expect(detectLanguage(['fr-FR', 'es-MX', 'en-US'])).toBe('es');
  expect(detectLanguage(['de-DE'])).toBe('en');
});
