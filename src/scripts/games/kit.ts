// Shared by the games: best scores kept in this browser, page helpers, and a canvas that stays sharp.
export const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
export const best = {
  get: (k: string) => { try { const v = localStorage.getItem(`hsh-${k}`); return v === null ? null : Number(v); } catch { return null; } },
  set: (k: string, v: number) => { try { localStorage.setItem(`hsh-${k}`, String(v)); } catch { /* storage blocked: no record kept */ } },
};
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export interface District { name: string; bn: string; box: number[] }
export const districts: District[] = JSON.parse($('#district-data').textContent!);
/** Every game gives back a way to stop it, for when the player leaves for another one. */
export interface Game { stop(): void }
/** A context measured in w x h units, whatever size the canvas is on screen. */
export function sharp(canvas: HTMLCanvasElement, w: number, h: number, redraw: () => void) {
  const c = canvas.getContext('2d')!;
  const fit = () => { const px = canvas.clientWidth; if (!px) return; const k = (px * Math.min(devicePixelRatio, 2)) / w; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); c.setTransform(k, 0, 0, k, 0, 0); redraw(); };
  new ResizeObserver(fit).observe(canvas);
  return c;
}
export const at = (canvas: HTMLCanvasElement, e: PointerEvent, w: number, h: number) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h }; };
