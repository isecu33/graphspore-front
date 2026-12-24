import { describe, expect, it, vi } from 'vitest';
import * as engine from './engine/gs3d.js';
import modelKeys from './model-keys.json';
import { hasModel, requestSnapshot } from './index';

vi.mock('./engine/gs3d.js', async (original) => ({ ...(await original()), snapshot: vi.fn() }));

const keys = Object.entries(modelKeys).flatMap(([group, names]) => names.map((name) => `${group}/${name}`));

describe('models3d', () => {
  it('lists exactly the models that the engine has', () => {
    expect(keys.sort()).toEqual(
      engine
        .list()
        .filter((key) => !key.startsWith('_'))
        .sort(),
    );
  });

  it('describes every model in both languages', () => {
    expect(keys.filter((key) => !engine.info(key)?.es || !engine.info(key)?.en)).toEqual([]);
  });

  it('has no model when the device has no WebGL', () => {
    expect(hasModel(keys[0]!)).toBe(false);
  });

  it('makes a snapshot once, and skips aborted requests', async () => {
    const snapshot = vi.mocked(engine.snapshot).mockReturnValue('data:image/png;base64,x');
    expect(await requestSnapshot('base/sac', AbortSignal.abort())).toBeNull();
    const [first, second] = await Promise.all([requestSnapshot('base/sac'), requestSnapshot('base/sac')]);
    expect([first, second]).toEqual(['data:image/png;base64,x', 'data:image/png;base64,x']);
    expect(snapshot).toHaveBeenCalledTimes(1);
  });

  it('continues with the next snapshot after one fails', async () => {
    vi.mocked(engine.snapshot)
      .mockImplementationOnce(() => {
        throw new Error('lost context');
      })
      .mockReturnValue('data:ok');
    const failed = requestSnapshot('base/plain');
    const next = requestSnapshot('base/root');
    await expect(failed).rejects.toThrow('lost context');
    expect(await next).toBe('data:ok');
  });
});
