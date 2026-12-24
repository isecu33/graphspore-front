/**
 * Typed door to the three.js model engine. The engine and three.js are only downloaded when the first model is
 * asked for. The list of models is a small file of its own, so that a screen can choose between photo and model
 * without that download.
 */
import modelKeys from './model-keys.json';
import type * as Engine from './engine/gs3d.js';

export type { ModelInfo, MountedModel } from './engine/gs3d.js';
export type ModelEngine = typeof Engine;

const KEYS = new Set(Object.entries(modelKeys).flatMap(([group, names]) => names.map((name) => `${group}/${name}`)));

let webgl: boolean | undefined;
function webglAvailable(): boolean {
  if (webgl === undefined) {
    const context = document.createElement('canvas').getContext('webgl2');
    webgl = context !== null;
    // Browsers allow few live contexts, and the engine needs one of them.
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return webgl;
}

/** True when there is a model for this key and the device can draw it. */
export const hasModel = (key: string): boolean => KEYS.has(key) && webglAvailable();

let engine: Promise<ModelEngine> | undefined;
export function loadModels(): Promise<ModelEngine> {
  engine ??= import('./engine/gs3d.js').catch((error: unknown) => {
    // A lost connection must not be remembered: the next request tries again.
    engine = undefined;
    throw error;
  });
  return engine;
}

const SNAPSHOT_SIZE = 330;
const snapshots = new Map<string, string>();
let queue: Promise<unknown> = Promise.resolve();
const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 8));

export const cachedSnapshot = (key: string): string | undefined => snapshots.get(key);

/**
 * A still picture of a model as a data URL. Building one blocks the page for a moment, so they are made one at a
 * time with a pause between them, and kept. Abort the signal when the picture is no longer needed.
 */
export function requestSnapshot(key: string, signal?: AbortSignal): Promise<string | null> {
  const job = queue.then(async () => {
    const known = snapshots.get(key);
    if (known || signal?.aborted) return known ?? null;
    const models = await loadModels();
    const url = models.snapshot(key, { w: SNAPSHOT_SIZE, h: SNAPSHOT_SIZE });
    if (url) snapshots.set(key, url);
    await nextFrame();
    return url;
  });
  queue = job.catch(() => undefined);
  return job;
}
