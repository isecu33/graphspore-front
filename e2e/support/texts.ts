import candidates from '../../src/i18n/locales/es/candidates.json' with { type: 'json' };
import common from '../../src/i18n/locales/es/common.json' with { type: 'json' };
import compare from '../../src/i18n/locales/es/compare.json' with { type: 'json' };
import graph from '../../src/i18n/locales/es/graph.json' with { type: 'json' };
import guide from '../../src/i18n/locales/es/guide.json' with { type: 'json' };
import media from '../../src/i18n/locales/es/media.json' with { type: 'json' };
import offline from '../../src/i18n/locales/es/offline.json' with { type: 'json' };
import settings from '../../src/i18n/locales/es/settings.json' with { type: 'json' };
import start from '../../src/i18n/locales/es/start.json' with { type: 'json' };

/** What the app says, from its own files: a better wording never breaks a test. */
export const es = { candidates, common, compare, graph, guide, media, offline, settings, start };

/** Fills in a text the way i18next does. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(values[name] ?? ''));

/** The start of a text, up to its first value. */
export const startOf = (text: string): RegExp =>
  new RegExp(`^${(text.split('{{')[0] ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
