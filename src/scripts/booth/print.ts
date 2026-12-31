// Turns three photos into something worth keeping: a strip, a square or a postcard, in a painted frame.
import { C, flower } from '../draw';
import { DESIGNS, hood } from '../rickart';

type Ctx = CanvasRenderingContext2D;
const STITCH = ['#cf2b14', '#1f5fbf', '#075c43', '#d3186a'];
function running(c: Ctx, color: string, path: () => void) { c.strokeStyle = color; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([13, 12]); c.beginPath(); path(); c.stroke(); c.setLineDash([]); }

function ground(c: Ctx, w: number, h: number, frame: string) {
  const d = DESIGNS.find((x) => x.id === frame);
  if (d) {
    const size = 760, t = document.createElement('canvas'); t.width = t.height = size; hood(t.getContext('2d')!, size, d);
    for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size) c.drawImage(t, x, y);
    return { band: d.band, text: C.white, small: C.yolk, edge: C.yolk };
  }
  if (frame === 'film') {
    c.fillStyle = '#0c1c1e'; c.fillRect(0, 0, w, h); c.fillStyle = C.white;
    for (let y = 12; y < h; y += 42) for (const x of [10, w - 32]) { c.beginPath(); c.roundRect(x, y, 22, 26, 6); c.fill(); }
    return { band: '#0c1c1e', text: C.white, small: C.yolk, edge: '' };
  }
  c.fillStyle = C.white; c.fillRect(0, 0, w, h);
  if (frame === 'kantha') { // rows of running stitch following the edge, with stitched flowers
    for (let i = 0; i < 2; i++) running(c, STITCH[i], () => c.roundRect(10 + i * 15, 10 + i * 15, w - 20 - i * 30, h - 20 - i * 30, 18));
    return { band: C.white, text: '#cf2b14', small: '#1f5fbf', edge: '#1f5fbf' };
  }
  return { band: C.white, text: C.ink, small: '#075c43', edge: '' };
}
export function print(canvas: HTMLCanvasElement, shots: HTMLCanvasElement[], layout: string, frame: string, bn: string, name: string) {
  const [w, h] = layout === 'square' ? [1440, 1440] : layout === 'card' ? [1800, 1200] : [720, 1874];
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d')!, look = ground(c, w, h, frame);
  const photo = (i: number, x: number, y: number, pw: number) => {
    const b = pw > 900 ? 14 : 11, ph = pw * 0.75;
    c.fillStyle = C.white; c.fillRect(x - b, y - b, pw + b * 2, ph + b * 2);
    if (frame === 'kantha') running(c, STITCH[i], () => c.rect(x - 7, y - 7, pw + 14, ph + 14));
    c.drawImage(shots[i], x, y, pw, ph);
  };
  const fit = (text: string, px: number, max: number, family: string) => { do c.font = `800 ${px}px "Anek ${family} Variable", sans-serif`; while (c.measureText(text).width > max && (px -= 4) > 30); return px; };
  const plate = (x: number, y: number, pw: number, ph: number) => { if (look.edge) { c.fillStyle = look.edge; c.beginPath(); c.roundRect(x - 8, y - 8, pw + 16, ph + 16, 30); c.fill(); } c.fillStyle = look.band; c.beginPath(); c.roundRect(x, y, pw, ph, 24); c.fill(); };
  /** The name panel: the site's name, the district in Bangla, and flowers. */
  const names = (x: number, y: number, pw: number, ph: number, title: boolean) => {
    plate(x, y, pw, ph);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const mid = x + pw / 2, small = title ? ph * 0.13 : ph * 0.2, r = Math.min(ph * (title ? 0.15 : 0.27), 66), at = y + ph * (title ? 0.5 : 0.4);
    c.fillStyle = look.text;
    if (title) { fit('High School Hacks', ph * 0.19, pw * 0.88, 'Latin'); c.fillText('High School Hacks', mid, y + ph * 0.19); }
    fit(bn, ph * (title ? 0.29 : 0.45), pw - r * 4 - 56, 'Bangla'); c.fillText(bn, mid, at + ph * 0.03);
    c.fillStyle = look.small; c.font = `700 ${small}px "Anek Latin Variable", sans-serif`; c.fillText(`${name}, 2027`, mid, y + ph * (title ? 0.81 : 0.78));
    for (const s of [-1, 1]) { const fx = mid + s * (pw / 2 - r - 18); c.fillStyle = C.white; c.beginPath(); c.arc(fx, at, r, 0, 7); c.fill(); flower(c, fx, at, r * 0.9); }
  };
  if (layout === 'square') {
    const pw = 636; [[60, 60], [744, 60], [60, 0]].forEach(([x, y], i) => photo(i, x, y || 60 + pw * 0.75 + 48, pw));
    names(744, 60 + pw * 0.75 + 48, pw, pw * 0.75, true);
    const y = 60 + (pw * 0.75 + 48) * 2 + 10; plate(60, y, 1320, 1440 - y - 60);
    const cy = y + (1440 - y - 60) / 2, sew = [C.pink, C.yolk, C.orange, C.pink, C.yolk, C.orange, C.pink];
    sew.forEach((col, i) => { const x = 130 + i * 197, r = Math.min(86, (1440 - y - 60) / 2 - 24); c.fillStyle = C.white; c.beginPath(); c.arc(x, cy, r, 0, 7); c.fill(); flower(c, x, cy, r * 0.9, [col, C.white, i % 2 ? C.red : C.yolk]); });
  } else if (layout === 'card') {
    photo(0, 64, 64, 1080); photo(1, 1204, 64, 532); photo(2, 1204, 64 + 399 + 12, 532);
    names(64, 922, 1672, 214, false);
  } else {
    const m = 60, pw = w - m * 2, ph = pw * 0.75, top = 154;
    plate(m, 34, pw, 84); c.fillStyle = look.text; c.textAlign = 'center'; c.textBaseline = 'middle'; fit('High School Hacks', 68, pw - 50, 'Latin'); c.fillText('High School Hacks', w / 2, 80);
    for (let i = 0; i < 3; i++) photo(i, m, top + i * (ph + 38), pw);
    names(m, top + 3 * (ph + 38) + 4, pw, h - (top + 3 * (ph + 38) + 4) - 36, false);
  }
}
/** A small picture of a frame for the picker. */
export function frameThumb(canvas: HTMLCanvasElement, frame: string) {
  const c = canvas.getContext('2d')!, big = document.createElement('canvas'); big.width = 480; big.height = 480; const g = big.getContext('2d')!;
  ground(g, 480, 480, frame); g.fillStyle = C.white; g.fillRect(105, 135, 270, 210); g.fillStyle = C.sky; g.fillRect(118, 148, 244, 184); g.fillStyle = C.yolk; g.beginPath(); g.arc(310, 196, 26, 0, 7); g.fill(); g.fillStyle = C.green; g.fillRect(118, 270, 244, 62);
  c.drawImage(big, 0, 0, canvas.width, canvas.height);
}
