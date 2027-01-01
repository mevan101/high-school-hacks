// Shared by the games: best scores kept in this browser, page helpers, and a canvas that stays sharp.
import { awards } from '../../data/awards';
import { C, flower } from '../draw';
import { DESIGNS, hood } from '../rickart';
import { petalsFrom, shower } from '../fx';
import { isMuted, sound } from '../sound';

export const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
export const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
export const best = {
  get: (k: string) => { try { const v = localStorage.getItem(`hsh-${k}`); return v === null ? null : Number(v); } catch { return null; } },
  set: (k: string, v: number) => { try { localStorage.setItem(`hsh-${k}`, String(v)); } catch { /* storage blocked: no record kept */ } },
};
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export interface District { name: string; bn: string; box: number[] }
export const districts: District[] = JSON.parse($('#district-data').textContent!);
/** Every game gives back a way to stop it, for when the player leaves for another one, and may pick up again when they return. */
export interface Game { stop(): void; resume?(): void }
/** A context measured in w x h units, whatever size the canvas is on screen. */
export function sharp(canvas: HTMLCanvasElement, w: number, h: number, redraw: () => void) {
  const c = canvas.getContext('2d')!;
  const fit = () => { const px = canvas.clientWidth; if (!px) return; const k = (px * Math.min(devicePixelRatio, 2)) / w; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); c.setTransform(k, 0, 0, k, 0, 0); redraw(); };
  new ResizeObserver(fit).observe(canvas);
  return c;
}
export const at = (canvas: HTMLCanvasElement, e: PointerEvent, w: number, h: number) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * w, y: ((e.clientY - r.top) / r.height) * h }; };

export function shuffle<T>(list: T[]) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** A short buzz on phones that have one. Follows the sound switch. */
export const buzz = (ms: number) => { if (!isMuted()) try { navigator.vibrate?.(ms); } catch { /* not allowed here */ } };

/* Marigolds: up to three for each game */
export const flowersFor = (id: string) => { const a = awards.find((x) => x.id === id)!, v = best.get(a.key); return v === null ? 0 : a.goals.filter((g) => (a.less ? v <= g : v >= g)).length; };
export function showFlowers() {
  let all = 0;
  for (const a of awards) {
    const n = flowersFor(a.id), left = a.goals[n];
    all += n;
    for (const el of $$(`[data-flowers='${a.id}']`)) { el.dataset.n = String(n); el.setAttribute('aria-label', `${n} of 3 flowers`); }
    $(`[data-goal='${a.id}']`).textContent = left === undefined ? 'All three flowers are yours.' : `Next flower: ${a.say(left)}.`;
  }
  $('#flower-count').textContent = all === 18 ? 'All 18 flowers. That’s the whole garland.' : `${all} of 18 flowers`;
  $$('.garland i').forEach((el, i) => el.classList.toggle('on', i < all));
}
/** Keeps the best result. Petals fall for a new best, more of them for a new flower. */
export function report(id: string, value: number) {
  const a = awards.find((x) => x.id === id)!, was = best.get(a.key), before = flowersFor(id), better = was === null || (a.less ? value < was : value > was);
  if (better) best.set(a.key, value);
  const won = flowersFor(id) - before;
  showFlowers();
  if (won > 0) { shower(); sound.win(); const el = $(`#game-${id} [data-flowers]`); el.classList.remove('won'); void el.offsetWidth; el.classList.add('won'); petalsFrom(el, 22); }
  return { better, words: won > 0 ? ` You earned ${won === 1 ? 'a flower' : `${won} flowers`}.` : '' };
}

/** A new round has begun, so the last round's card is no longer on offer. */
export const dropCard = (id: string) => { $(`#game-${id} [data-save]`).hidden = true; };
/* A picture of the result to keep or send. It is made here and goes nowhere unless the player shares it. */
export function offerCard(id: string, big: string, line: string) {
  const b = $<HTMLButtonElement>(`#game-${id} [data-save]`), a = awards.find((x) => x.id === id)!;
  b.hidden = false;
  b.onclick = () => {
    const c = document.createElement('canvas'), g = c.getContext('2d')!, look = DESIGNS[best.get('design') ?? 0] ?? DESIGNS[0], n = flowersFor(id);
    c.width = c.height = 1080;
    hood(g, 1080, look);
    g.fillStyle = C.yolk; g.beginPath(); g.roundRect(92, 92, 896, 896, 70); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(108, 108, 864, 864, 58); g.fill();
    g.textAlign = 'center'; g.fillStyle = C.ink;
    const fit = (text: string, y: number, px: number, weight = 800) => { g.font = `${weight} ${px}px "Anek Latin Variable", sans-serif`; const w = g.measureText(text).width; if (w > 780) g.font = `${weight} ${Math.floor((px * 780) / w)}px "Anek Latin Variable", sans-serif`; g.fillText(text, 540, y); };
    fit(a.name, 252, 84); fit(big, 540, 270); fit(line, 622, 50, 600);
    for (let i = 0; i < 3; i++) { if (i < n) flower(g, 380 + i * 160, 740, 66, [C.orange, C.yolk, C.orange]); else { g.strokeStyle = C.ink; g.lineWidth = 5; g.setLineDash([12, 12]); g.beginPath(); g.arc(380 + i * 160, 740, 52, 0, 7); g.stroke(); g.setLineDash([]); } }
    fit('High School Hacks 2027', 908, 50, 700);
    c.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob); link.download = `high-school-hacks-${id}.png`; link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  };
}
