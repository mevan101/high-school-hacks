// Petals and floating words over the page. One canvas, drawn only while something is in the air.
import { C } from './draw';

interface Bit { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; age: number; life: number; color: string; text?: string }
let bits: Bit[] = [], frame = 0, last = 0, canvas: HTMLCanvasElement | undefined;
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => { try { return quiet.matches || sessionStorage.getItem('calm') === '1'; } catch { return quiet.matches; } };
const FACE = '"Anek Latin Variable", "Anek Bangla Variable", sans-serif';
const PETALS = [C.orange, C.yolk, C.pink, C.orange, C.white];

function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000), c = canvas!.getContext('2d')!, k = Math.min(devicePixelRatio, 2);
  last = now;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => (b.age += dt) < b.life && b.y < innerHeight + 40);
  for (const b of bits) {
    const fade = Math.min(1, (b.life - b.age) * 3);
    b.x += b.vx * dt; b.y += b.vy * dt;
    c.globalAlpha = fade;
    if (b.text) {
      b.vy *= Math.exp(-dt * 2.4);
      const s = Math.min(1, b.age / 0.12);
      c.font = `800 ${b.size * (0.6 + 0.4 * s)}px ${FACE}`;
      c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = b.size * 0.24; c.strokeStyle = C.ink; c.fillStyle = b.color;
      c.strokeText(b.text, b.x, b.y); c.fillText(b.text, b.x, b.y);
      continue;
    }
    b.vx *= Math.exp(-dt * 1.7); b.vy += (190 - b.vy) * dt * 2.1; b.turn += b.spin * dt;
    c.save(); c.translate(b.x + Math.sin(b.age * 5 + b.spin) * 7, b.y); c.rotate(b.turn); c.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(b.age * 4 + b.spin)));
    c.fillStyle = b.color; c.beginPath(); c.ellipse(0, 0, b.size, b.size * 0.58, 0, 0, 7); c.fill(); c.restore();
  }
  c.globalAlpha = 1;
  if (bits.length) frame = requestAnimationFrame(loop); else { frame = 0; canvas!.remove(); }
}
function wake() {
  canvas ??= Object.assign(document.createElement('canvas'), { className: 'fx' });
  canvas.setAttribute('aria-hidden', 'true');
  // only the full-screen element is drawn while a game fills the screen
  const home = document.fullscreenElement ?? document.body;
  if (canvas.parentElement !== home) home.append(canvas);
  const k = Math.min(devicePixelRatio, 2), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
}
/** A handful of marigold petals from a point on the screen. */
export function petals(x: number, y: number, n = 14, push = 1) {
  if (calm() || bits.length > 260) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (120 + Math.random() * 260) * push;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 170 * push, turn: a, spin: (Math.random() - 0.5) * 9, size: 5 + Math.random() * 6, age: 0, life: 1 + Math.random() * 1.1, color: PETALS[i % PETALS.length] });
  }
  wake();
}
export const petalsFrom = (el: Element, n?: number, push?: number) => { const r = el.getBoundingClientRect(); petals(r.left + r.width / 2, r.top + r.height / 2, n, push); };
/** Petals from the top of the screen, for a best score or a finished set. */
export function shower() {
  if (calm()) return;
  for (let i = 0; i < 90; i++) bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 60, vy: 150, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 7, size: 6 + Math.random() * 7, age: 0, life: 6, color: PETALS[i % PETALS.length] });
  wake();
}
/** A short word that rises and fades: +10, or a district's name. */
export function word(text: string, x: number, y: number, size = 30, color = C.yolk) {
  if (calm()) return;
  bits = bits.filter((b) => !b.text || b.age > 0.12 || Math.abs(b.x - x) > 60);
  const life = size > 40 ? 1.5 : 0.8;
  wake();
  // the whole word stays on the screen, outline included
  const c = canvas!.getContext('2d')!;
  c.font = `800 ${size}px ${FACE}`;
  const wide = c.measureText(text).width + size * 0.24, fit = Math.min(1, (innerWidth - 16) / wide), half = (wide * fit) / 2 + 8;
  bits.push({ x: Math.max(half, Math.min(innerWidth - half, x)), y, vx: 0, vy: -150, turn: 0, spin: 0, size: size * fit, age: 0, life, color, text });
}
