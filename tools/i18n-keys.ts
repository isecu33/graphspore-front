import ts from 'typescript';

export interface Texts {
  [key: string]: string | Texts;
}
/** A key found in code. `pattern` matches the full key "namespace:path", with a wildcard for each ${...}. */
export interface UsedKey {
  where: string;
  pattern?: RegExp;
  problem?: string;
}

const DEFAULT_NAMESPACE = 'common';
const PLURAL = /_(zero|one|two|few|many|other)$/;
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Regular expression sources for the keys an expression can give, or null when they cannot be known. */
function keyPatterns(node: ts.Expression): string[] | null {
  if (ts.isStringLiteralLike(node)) return [escape(node.text)];
  if (ts.isTemplateExpression(node)) {
    return [escape(node.head.text) + node.templateSpans.map((span) => '[\\w.-]+' + escape(span.literal.text)).join('')];
  }
  if (ts.isConditionalExpression(node)) {
    const [yes, no] = [keyPatterns(node.whenTrue), keyPatterns(node.whenFalse)];
    return yes && no && [...yes, ...no];
  }
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return keyPatterns(node.expression);
  return null;
}

/** Finds t('key'), t(`key.${part}`) and <Trans i18nKey>. The namespace comes from useTranslation('...') in the same file; of a list, the first one. */
export function findUsedKeys(file: string, code: string): UsedKey[] {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const namespaces = new Map<string, string>();
  const used: UsedKey[] = [];

  const add = (node: ts.Expression | undefined, namespace: string) => {
    if (!node) return;
    const where = `${file}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
    const patterns = keyPatterns(node);
    if (!patterns) {
      used.push({ where, problem: 'the key must be a text or a template, so that it can be checked' });
      return;
    }
    for (const key of patterns)
      used.push({ where, pattern: new RegExp(`^${key.includes(':') ? key : `${namespace}:${key}`}$`) });
  };

  const visitDeclarations = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      ts.isCallExpression(node.initializer) &&
      node.initializer.expression.getText() === 'useTranslation' &&
      ts.isObjectBindingPattern(node.name)
    ) {
      let argument = node.initializer.arguments[0];
      if (argument && ts.isArrayLiteralExpression(argument)) argument = argument.elements[0];
      const namespace = argument && ts.isStringLiteralLike(argument) ? argument.text : DEFAULT_NAMESPACE;
      for (const element of node.name.elements) {
        if ((element.propertyName ?? element.name).getText() === 't') namespaces.set(element.name.getText(), namespace);
      }
    }
    ts.forEachChild(node, visitDeclarations);
  };
  const visitUses = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText();
      const namespace = namespaces.get(callee) ?? (/(^|\.)t$/.test(callee) ? DEFAULT_NAMESPACE : undefined);
      if (namespace) add(node.arguments[0], namespace);
    }
    if (ts.isJsxAttribute(node) && node.name.getText() === 'i18nKey' && node.initializer) {
      const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
      add(value as ts.Expression, namespaces.values().next().value ?? DEFAULT_NAMESPACE);
    }
    ts.forEachChild(node, visitUses);
  };
  visitDeclarations(source);
  visitUses(source);
  return used;
}

function flatten(texts: Texts, prefix = ''): Map<string, string> {
  const flat = new Map<string, string>();
  for (const [key, value] of Object.entries(texts)) {
    if (typeof value === 'string') flat.set(prefix + key, value);
    else for (const [path, text] of flatten(value, `${prefix}${key}${prefix ? '.' : ':'}`)) flat.set(path, text);
  }
  return flat;
}
const placeholders = (text: string) =>
  [...text.matchAll(/{{\s*(\w+)/g)]
    .map((match) => match[1])
    .sort()
    .join();

/** Every problem in one line each. `languages` maps a language to its namespaces. */
export function checkTexts(languages: Record<string, Texts>, used: readonly UsedKey[]): string[] {
  const problems = used.flatMap(({ where, problem }) => (problem ? [`${where} ${problem}`] : []));
  const all = Object.entries(languages).map(([language, texts]) => ({ language, texts: flatten(texts) }));
  const keys = new Set(all.flatMap(({ texts }) => [...texts.keys()]));

  for (const key of keys) {
    const [first, ...others] = all.filter(({ texts }) => texts.has(key));
    for (const { language, texts } of all) {
      if (!texts.has(key)) problems.push(`${language} has no ${key}`);
      else if (!texts.get(key)?.trim()) problems.push(`${language} has an empty ${key}`);
    }
    for (const { language, texts } of others) {
      if (placeholders(texts.get(key) ?? '') !== placeholders(first?.texts.get(key) ?? '')) {
        problems.push(`${key} has other {{placeholders}} in ${language} than in ${first?.language}`);
      }
    }
    if (
      !used.some(({ pattern }) => pattern?.test(key) ?? false) &&
      !used.some(({ pattern }) => pattern?.test(key.replace(PLURAL, '')) ?? false)
    ) {
      problems.push(`${key} is not used`);
    }
  }
  const known = [...keys, ...[...keys].map((key) => key.replace(PLURAL, ''))];
  for (const { where, pattern } of used) {
    if (pattern && !known.some((key) => pattern.test(key)))
      problems.push(`${where} uses ${pattern.source}, which does not exist`);
  }
  return problems;
}
