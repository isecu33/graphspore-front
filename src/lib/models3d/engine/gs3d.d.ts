/** Types for the parts of the engine that the app uses. The engine itself is plain JavaScript. */
export interface ModelInfo {
  id: string;
  es: string;
  en: string;
  cuttable: boolean;
}
export interface MountedModel {
  /** False when the device has no WebGL or the model is unknown. */
  ok: boolean;
  element: HTMLCanvasElement;
  cut(open: boolean): MountedModel;
  spin(on: boolean): MountedModel;
  dispose(): void;
}
export function list(): string[];
export function info(id: string): ModelInfo | null;
export function supported(): boolean;
export function mount(element: HTMLElement, id: string, options?: { spin?: boolean; cut?: boolean }): MountedModel;
export function snapshot(id: string, options?: { w?: number; h?: number; cut?: boolean }): string | null;
