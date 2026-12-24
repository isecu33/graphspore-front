import candidatesEn from './locales/en/candidates.json';
import commonEn from './locales/en/common.json';
import compareEn from './locales/en/compare.json';
import graphEn from './locales/en/graph.json';
import guideEn from './locales/en/guide.json';
import mediaEn from './locales/en/media.json';
import offlineEn from './locales/en/offline.json';
import resultsEn from './locales/en/results.json';
import settingsEn from './locales/en/settings.json';
import startEn from './locales/en/start.json';
import candidatesEs from './locales/es/candidates.json';
import commonEs from './locales/es/common.json';
import compareEs from './locales/es/compare.json';
import graphEs from './locales/es/graph.json';
import guideEs from './locales/es/guide.json';
import mediaEs from './locales/es/media.json';
import offlineEs from './locales/es/offline.json';
import resultsEs from './locales/es/results.json';
import settingsEs from './locales/es/settings.json';
import startEs from './locales/es/start.json';

/** One namespace per feature. English defines the keys that TypeScript accepts. */
const en = {
  common: commonEn,
  start: startEn,
  guide: guideEn,
  compare: compareEn,
  graph: graphEn,
  candidates: candidatesEn,
  results: resultsEn,
  settings: settingsEn,
  media: mediaEn,
  offline: offlineEn,
};
const es = {
  common: commonEs,
  start: startEs,
  guide: guideEs,
  compare: compareEs,
  graph: graphEs,
  candidates: candidatesEs,
  results: resultsEs,
  settings: settingsEs,
  media: mediaEs,
  offline: offlineEs,
};

export const resources = { es, en };
export type Resources = typeof en;
export type AppLanguage = keyof typeof resources;
export const LANGUAGES = Object.keys(resources) as AppLanguage[];
