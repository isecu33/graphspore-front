import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const rawElements = {
  selector: 'JSXOpeningElement[name.name=/^(button|input|select|textarea|dialog|a)$/]',
  message: 'Use the Mantine component instead of the raw element (docs/ARCHITECTURE.md, component rule 3).',
};
const textAttribute =
  'JSXAttribute[name.name=/^(aria-label|aria-description|title|alt|label|description|placeholder|legend|caption)$/]';
const literalText = [
  { selector: 'JSXText[value=/\\p{L}/u]', message: 'Visible text goes through t().' },
  {
    selector: ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > Literal[value=/\\p{L}/u]',
    message: 'Visible text goes through t().',
  },
  {
    selector:
      ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > TemplateLiteral > TemplateElement[value.raw=/\\p{L}/u]',
    message: 'Visible text goes through t().',
  },
  {
    selector: `${textAttribute} > Literal[value=/\\p{L}/u], ${textAttribute} > JSXExpressionContainer > :matches(Literal[value=/\\p{L}/u], TemplateLiteral[quasis.0.value.raw=/\\p{L}/u])`,
    message: 'Texts in attributes go through t() too.',
  },
  {
    selector: `:matches(${textAttribute}, JSXElement, JSXFragment) > JSXExpressionContainer > :matches(ConditionalExpression, LogicalExpression) > Literal[value=/\\p{L}/u]`,
    message: 'Visible text goes through t().',
  },
];

/** Import boundaries from the table in docs/ARCHITECTURE.md. */
const forbidImports = (message, ...group) => ({ group, message });
const appOnly = forbidImports('Nothing below src/app may import the app.', '@/app', '@/app/**');
const throughIndex = forbidImports('Import another feature only through its index.ts.', '@/features/*/**');
const noClimbing = forbidImports(
  'Use the @/ alias to leave the feature folder, so that the boundaries apply.',
  '**/../../**',
);
const features = forbidImports('This layer may not know the features.', '@/features/**');
const engineOnly = forbidImports('Show models with <MediaView> from @/features/media.', '@/lib/**', 'three');
const restrict = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

export default tseslint.config(
  {
    ignores: [
      'dist',
      'coverage',
      'playwright-report',
      'test-results',
      'src/api/schema.d.ts',
      'src/lib/models3d/engine/*.js',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  reactHooks.configs.flat.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_' }],
      'no-console': 'error',
    },
  },
  { files: ['public/**'], languageOptions: { globals: { window: 'readonly' } } },
  { files: ['tools/**'], rules: { 'no-console': 'off' } },
  {
    files: ['src/ui/**'],
    rules: {
      ...restrict(
        appOnly,
        features,
        engineOnly,
        forbidImports(
          'src/ui knows nothing about the API or translations. Pass props.',
          '@/api',
          '@/api/**',
          '@/i18n',
          '@/i18n/**',
          '*i18next',
          'openapi-fetch',
          '@tanstack/*',
          'react-router',
        ),
      ),
      'no-restricted-syntax': ['error', ...literalText],
    },
  },
  {
    files: ['src/api/**'],
    rules: restrict(
      appOnly,
      features,
      engineOnly,
      forbidImports('src/api holds data only.', '@/ui', '@/ui/**', '@/i18n', '@/i18n/**', '@mantine/*'),
    ),
  },
  {
    files: ['src/i18n/**'],
    rules: restrict(
      appOnly,
      features,
      engineOnly,
      forbidImports('src/i18n holds texts only.', '@/ui', '@/ui/**', '@/api', '@/api/**'),
    ),
  },
  {
    files: ['src/lib/**'],
    rules: restrict(
      appOnly,
      features,
      forbidImports('src/lib/models3d stands alone.', '@/ui', '@/ui/**', '@/api', '@/api/**', '@/i18n', '@/i18n/**'),
    ),
  },
  {
    files: ['src/features/**'],
    rules: {
      ...restrict(appOnly, throughIndex, noClimbing, engineOnly),
      'no-restricted-syntax': ['error', rawElements, ...literalText],
    },
  },
  {
    files: ['src/features/media/**'],
    rules: restrict(appOnly, throughIndex, noClimbing, forbidImports('Use @/lib/models3d.', 'three')),
  },
  {
    files: ['src/app/**'],
    rules: { ...restrict(throughIndex, engineOnly), 'no-restricted-syntax': ['error', rawElements, ...literalText] },
  },
  {
    files: ['**/*.test.{ts,tsx}', 'src/test/**', 'e2e/**'],
    rules: { 'no-restricted-syntax': 'off', '@typescript-eslint/no-non-null-assertion': 'off' },
  },
);
