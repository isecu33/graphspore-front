/**
 * Fails when an interface text is missing in a language, is not used, has other placeholders in another language,
 * or when the code asks for a key that does not exist. Usage: npm run i18n:check
 */
import { globSync, readFileSync } from 'node:fs';
import { checkTexts, findUsedKeys, type Texts } from './i18n-keys';

const LOCALES = 'src/i18n/locales';

function readLanguage(language: string): Texts {
  const texts: Texts = {};
  for (const file of globSync(`${LOCALES}/${language}/*.json`)) {
    const namespace = file.replace(/^.*[\\/]|\.json$/g, '');
    texts[namespace] = JSON.parse(readFileSync(file, 'utf8')) as Texts;
  }
  return texts;
}

const languages = [...new Set(globSync(`${LOCALES}/*/*.json`).map((file) => file.split(/[\\/]/).at(-2) ?? ''))];
const sources = globSync('src/**/*.{ts,tsx}').filter((file) => !/\.test\.tsx?$|\.d\.ts$|^src[\\/]test[\\/]/.test(file));
const used = sources.flatMap((file) => findUsedKeys(file, readFileSync(file, 'utf8')));
const problems = checkTexts(Object.fromEntries(languages.map((language) => [language, readLanguage(language)])), used);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`i18n: ${languages.join(', ')} have the same keys and all are used`);
