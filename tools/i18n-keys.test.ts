import { expect, it } from 'vitest';
import { checkTexts, findUsedKeys } from './i18n-keys';

const code = `
  const { t } = useTranslation(['guide', 'media']);
  const { t: tc } = useTranslation();
  t('title'); t(\`stage.\${id}\`); tc(open ? 'open' : 'close'); t('media:photo'); t('left', { count: 2 });
`;
const texts = {
  guide: { title: 'x', stage: { one: 'x' }, left_one: '{{count}}', left_other: '{{count}}' },
  common: { open: 'x', close: 'x' },
  media: { photo: 'x' },
};

it('accepts keys that exist everywhere and are used', () => {
  expect(checkTexts({ en: texts, es: structuredClone(texts) }, findUsedKeys('a.tsx', code))).toEqual([]);
});

it('reports missing, unused, unknown and unknowable keys', () => {
  const es = { ...texts, guide: { ...texts.guide, title: '{{name}}', extra: 'x' }, media: {} };
  const problems = checkTexts({ en: texts, es }, findUsedKeys('a.tsx', `${code} t(variable); t('nothing');`));
  expect(problems).toEqual([
    'a.tsx:5 the key must be a text or a template, so that it can be checked',
    'guide:title has other {{placeholders}} in es than in en',
    'es has no media:photo',
    'en has no guide:extra',
    'guide:extra is not used',
    'a.tsx:5 uses ^guide:nothing$, which does not exist',
  ]);
});
