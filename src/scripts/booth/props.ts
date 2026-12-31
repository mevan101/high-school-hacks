// The dress-up box. Everything is drawn about 200 across, around its own middle.
import { C, flower } from '../draw';
import { star, lotus, tigerFace, doel, peacock } from '../rickart';

type Ctx = CanvasRenderingContext2D;
const dot = (c: Ctx, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, color: string, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); c.fill(); };
const slab = (c: Ctx, x: number, y: number, w: number, h: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const shape = (c: Ctx, color: string, p: number[]) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const line = (c: Ctx, color: string, w: number, path: () => void) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); path(); c.stroke(); };
function bubble(c: Ctx, text: string, w: number, color: string) {
  slab(c, -w, -62, w * 2, 108, 50, C.white); shape(c, C.white, [-30, 30, 22, 36, -46, 88]);
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 74px "Anek Bangla Variable", sans-serif'; c.fillText(text, 0, 0);
}
export const paint: Record<string, (c: Ctx) => void> = {
  cinema(c) {
    slab(c, -104, -28, 208, 16, 8, C.ink);
    for (const s of [-1, 1]) { slab(c, s * 52 - 46, -30, 92, 64, 28, C.ink); slab(c, s * 52 - 37, -21, 74, 46, 20, '#3a2a6b'); shape(c, '#8d7ad0', [s * 52 - 22, -21, s * 52 - 4, -21, s * 52 - 24, 22, s * 52 - 36, 14]); }
  },
  round(c) { for (const s of [-1, 1]) { line(c, C.red, 11, () => c.arc(s * 53, 0, 40, 0, 7)); line(c, C.red, 9, () => { c.moveTo(s * 93, -6); c.lineTo(s * 108, -14); }); c.fillStyle = 'rgb(255 255 255 / 0.28)'; c.beginPath(); c.arc(s * 53, 0, 35, 0, 7); c.fill(); } line(c, C.red, 9, () => c.arc(0, 4, 14, Math.PI, 0)); },
  stars(c) { slab(c, -20, -10, 40, 10, 5, C.pink); for (const s of [-1, 1]) { star(c, s * 54, 0, 66, C.pink, 5, 0.55); star(c, s * 54, 0, 44, C.ink, 5, 0.55); } },
  moustache(c) { c.fillStyle = '#1c1512'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(s * 34, -44, s * 66, 2, s * 100, -34); c.bezierCurveTo(s * 98, 34, s * 34, 44, 0, 10); c.fill(); } },
  tiger(c) { tigerFace(c, 94); },
  phones(c) { line(c, C.ink, 17, () => c.arc(0, 12, 88, Math.PI, 0)); line(c, C.yolk, 7, () => c.arc(0, 12, 88, Math.PI * 1.15, Math.PI * 1.85)); for (const s of [-1, 1]) { slab(c, s * 88 - 23, -4, 46, 84, 20, C.pink); slab(c, s * 80 - 9, 6, 18, 64, 9, C.ink); } },
  crown(c) {
    c.fillStyle = C.yolk; c.beginPath(); c.moveTo(-95, 45); for (const [x, y] of [[-105, -50], [-55, -5], [0, -72], [55, -5], [105, -50], [95, 45]]) c.lineTo(x, y); c.fill();
    c.fillStyle = C.red; c.fillRect(-95, 26, 190, 26); for (const [x, y] of [[-105, -52], [0, -74], [105, -52]]) dot(c, x, y, 13, C.pink); for (const x of [-60, 0, 60]) dot(c, x, 39, 7, C.white);
  },
  mathal(c) { // the wide woven hat worn in the fields
    c.fillStyle = '#c98f3a'; c.beginPath(); c.moveTo(-118, 34); c.quadraticCurveTo(-44, 4, 0, -70); c.quadraticCurveTo(44, 4, 118, 34); c.quadraticCurveTo(0, 74, -118, 34); c.fill();
    for (let i = -4; i <= 4; i++) line(c, '#8f5a1c', 3, () => { c.moveTo(0, -68); c.quadraticCurveTo(i * 12, -8, i * 27, 50 - Math.abs(i) * 4); });
    for (const k of [0.35, 0.62, 0.88]) line(c, '#f0cc7e', 4, () => { c.moveTo(-112 * k, -70 + 105 * k); c.quadraticCurveTo(0, -56 + 132 * k, 112 * k, -70 + 105 * k); });
    dot(c, 0, -70, 9, C.red);
  },
  gamcha(c) {
    c.save(); c.beginPath(); c.moveTo(-100, -16); c.quadraticCurveTo(0, -46, 100, -16); c.lineTo(98, 24); c.quadraticCurveTo(0, -4, -98, 24); c.fillStyle = C.red; c.fill(); c.clip();
    c.fillStyle = C.white; for (let i = -100; i < 104; i += 26) c.fillRect(i, -50, 7, 90); c.fillStyle = C.green; for (let i = -88; i < 104; i += 26) c.fillRect(i, -50, 4, 90); line(c, C.yolk, 5, () => { c.moveTo(-100, 4); c.quadraticCurveTo(0, -25, 100, 4); }); c.restore();
    shape(c, C.red, [90, -6, 124, 38, 108, 62, 84, 14]); shape(c, '#b32312', [90, 0, 104, 58, 84, 74, 78, 16]); dot(c, 92, 4, 15, C.red);
  },
  party(c) { shape(c, C.teal, [0, -104, 62, 60, -62, 60]); shape(c, C.yolk, [-24, -40, 24, -40, 37, -6, -37, -6]); shape(c, C.pink, [-49, 26, 49, 26, 62, 60, -62, 60]); star(c, 0, -104, 27, C.yolk); for (let i = -2; i <= 2; i++) dot(c, i * 28, 62, 12, C.white); },
  petals(c) { line(c, C.green, 9, () => { c.moveTo(-100, 22); c.quadraticCurveTo(0, -40, 100, 22); }); for (const [x, y, r, k] of [[-90, 14, 24, 0], [-50, -7, 31, 1], [50, -7, 31, 1], [90, 14, 24, 0], [0, -16, 39, 2]]) flower(c, x, y, r, [[C.yolk, C.white, C.pink], [C.pink, C.white, C.yolk], [C.red, C.yolk, C.white]][k]); },
  cap(c) { oval(c, 52, 34, 78, 16, '#a81f10'); c.fillStyle = C.red; c.beginPath(); c.moveTo(-80, 36); c.bezierCurveTo(-86, -72, 80, -72, 76, 36); c.quadraticCurveTo(0, 20, -80, 36); c.fill(); dot(c, 0, -46, 10, C.yolk); dot(c, 6, -6, 33, C.white); flower(c, 6, -6, 30); },
  garland(c) { for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI, x = Math.cos(a) * 100, y = Math.sin(a) * 105 - 40; dot(c, x, y, 15, i % 4 === 2 ? C.yolk : C.orange); dot(c, x, y, 6, C.red); } },
  tea(c) {
    shape(c, 'rgb(255 255 255 / 0.75)', [-46, -44, 46, -44, 34, 84, -34, 84]); shape(c, '#b8622a', [-41, -14, 41, -14, 31, 76, -31, 76]); oval(c, 0, -14, 41, 9, '#d98a4c'); shape(c, 'rgb(255 255 255 / 0.5)', [-32, -36, -22, -36, -16, 70, -24, 70]);
    for (const x of [-18, 16]) line(c, C.white, 7, () => { c.moveTo(x, -58); c.bezierCurveTo(x + 18, -72, x - 18, -84, x + 2, -100); });
  },
  fuchka(c) {
    oval(c, 0, 58, 104, 26, C.white); oval(c, 0, 54, 84, 17, '#dfe9ea');
    for (const [x, y] of [[-50, 26], [50, 26], [0, 4]]) { dot(c, x, y, 40, '#d9973c'); dot(c, x - 3, y - 3, 35, '#efb95c'); oval(c, x, y - 15, 25, 15, '#6b3510'); oval(c, x, y - 19, 20, 11, '#e9b949'); for (const [a, b, col] of [[-9, -23, '#1f9a4c'], [7, -20, '#c2447f'], [0, -27, C.white]] as const) dot(c, x + a, y + b, 4.5, col); }
  },
  ilish(c) {
    shape(c, '#6f93a8', [62, 0, 116, -44, 100, 0, 116, 44]); c.fillStyle = '#dfe9f0'; c.beginPath(); c.moveTo(-108, 4); c.quadraticCurveTo(-30, -68, 76, 0); c.quadraticCurveTo(-30, 66, -108, 4); c.fill();
    c.fillStyle = '#6f93a8'; c.beginPath(); c.moveTo(-108, 4); c.quadraticCurveTo(-30, -68, 76, 0); c.quadraticCurveTo(-30, -30, -108, 4); c.fill(); shape(c, '#54788e', [-22, -34, 14, -62, 20, -26]);
    line(c, '#9db8c8', 3, () => { for (const x of [-40, -18, 4, 26]) { c.moveTo(x, -10); c.arc(x - 8, 2, 14, -0.9, 0.9); } }); line(c, '#54788e', 4, () => c.arc(-86, 4, 26, -0.9, 0.9)); dot(c, -84, -3, 8, C.white); dot(c, -85, -3, 4.5, C.ink);
  },
  laptop(c) {
    slab(c, -76, -74, 152, 108, 10, C.ink); slab(c, -67, -65, 134, 90, 5, '#17383d'); for (const [x, y, w, col] of [[-56, -52, 40, C.pink], [-10, -52, 56, C.yolk], [-44, -34, 62, C.sky], [-44, -16, 34, C.orange], [-4, -16, 44, C.sky], [-56, 2, 28, C.pink]] as const) slab(c, x, y, w, 9, 4, col);
    shape(c, '#dfe9ea', [-80, 36, 80, 36, 104, 66, -104, 66]); shape(c, '#a9bfc2', [-104, 66, 104, 66, 98, 76, -98, 76]); shape(c, '#a9bfc2', [-24, 52, 24, 52, 28, 62, -28, 62]);
  },
  bell(c) { slab(c, -16, 40, 32, 34, 8, '#7d9296'); dot(c, 0, 0, 74, '#8fa5a9'); dot(c, 0, 0, 65, '#dfe9ea'); dot(c, 0, 0, 49, C.red); flower(c, 0, 0, 45, [C.yolk, C.white, C.pink]); line(c, C.white, 7, () => c.arc(0, 0, 57, 3.6, 4.6)); for (const s of [-1, 1]) for (const k of [0, 1]) line(c, C.yolk, 9, () => { const a = -0.5 - k * 0.42; c.moveTo(Math.cos(a) * 88 * s, Math.sin(a) * 88); c.lineTo(Math.cos(a) * 110 * s, Math.sin(a) * 110); }); },
  wow(c) { bubble(c, 'বাহ!', 88, '#d3186a'); },
  hack(c) { bubble(c, 'হ্যাকাথন!', 148, '#075c43'); },
  badge(c) { dot(c, 0, 0, 92, C.white); dot(c, 0, 0, 80, C.red); c.fillStyle = C.yolk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 96px "Anek Bangla Variable", sans-serif'; c.fillText('৬৪', 0, 10); },
  flower(c) { dot(c, 0, 0, 92, C.white); flower(c, 0, 0, 82); },
  lotus(c) { c.save(); c.translate(0, 50); lotus(c, 0, 0, 100); c.restore(); },
  doel(c) { c.save(); c.scale(1.25, 1.25); c.translate(10, 4); c.lineJoin = 'round'; doel(c); c.restore(); },
  peacock(c) { c.save(); c.translate(0, 62); peacock(c, 0.86); c.restore(); },
  star(c) { star(c, 0, 4, 104, C.white, 5, 0.52); star(c, 0, 4, 86, C.yolk, 5, 0.5); star(c, 0, 4, 40, C.pink, 5, 0.5); },
};
/** Where a new one lands, as a share of the picture's height, and how big. */
export const lands: Record<string, [number, number]> = { crown: [0.2, 1.1], mathal: [0.18, 1.5], gamcha: [0.27, 1.1], party: [0.16, 1.1], petals: [0.23, 1.2], cap: [0.2, 1.2], garland: [0.7, 1.2], tea: [0.74, 1], fuchka: [0.8, 1.1], ilish: [0.76, 1.3], laptop: [0.78, 1.3], bell: [0.78, 0.9], phones: [0.36, 1.2], tiger: [0.38, 1.2], moustache: [0.5, 0.8], wow: [0.18, 1], hack: [0.18, 1], doel: [0.2, 1], peacock: [0.24, 1], star: [0.18, 0.9] };
export function thumb(canvas: HTMLCanvasElement, kind: string) {
  const c = canvas.getContext('2d')!, w = canvas.width, k = kind === 'hack' ? 0.7 : 0.84;
  c.reset(); c.translate(w / 2, w / 2); c.scale((w / 230) * k, (w / 230) * k); paint[kind](c);
}
