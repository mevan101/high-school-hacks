// Eight cameras. Each has a painted body that goes round the picture, and a film of its own.
// The films use canvas blending, not ctx.filter, which Safari doesn't have.
import { C, flower } from '../draw';
import { DESIGNS, hood } from '../rickart';

type Ctx = CanvasRenderingContext2D;
export const BODY = { w: 1100, h: 940, x: 70, y: 140 }; // the picture, 960 x 720, sits here
const W = 960, H = 720;
const slab = (c: Ctx, x: number, y: number, w: number, h: number, r: number, color: string | CanvasPattern) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const dot = (c: Ctx, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const tile = (w: number, h: number, draw: (c: Ctx) => void) => { const t = document.createElement('canvas'); t.width = w; t.height = h; draw(t.getContext('2d')!); return t; };
const wash = (c: Ctx, mode: GlobalCompositeOperation, color: string | CanvasPattern | CanvasGradient, alpha = 1) => { c.globalCompositeOperation = mode; c.globalAlpha = alpha; c.fillStyle = color; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
/** The picture laid over itself: more contrast, more punch. */
const punch = (c: Ctx, alpha: number, mode: GlobalCompositeOperation = 'soft-light') => { c.globalCompositeOperation = mode; c.globalAlpha = alpha; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(c.canvas, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
let edge: CanvasGradient | undefined, dots: CanvasPattern | null, lines: CanvasPattern | null, corner: HTMLCanvasElement | undefined;
const vignette = (c: Ctx, alpha: number) => { if (!edge) { edge = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.86); edge.addColorStop(0, '#fff'); edge.addColorStop(1, '#2a1a12'); } wash(c, 'multiply', edge, alpha); };

export const films: Record<string, (c: Ctx, t: number) => void> = {
  plain() {},
  rickshaw(c) { // painted corners
    corner ??= tile(260, 260, (g) => { for (const [x, y, r, k] of [[56, 56, 74, 0], [158, 38, 44, 1], [38, 158, 44, 1], [224, 26, 26, 2], [26, 224, 26, 2]]) { flower(g, x, y, r, [[C.pink, C.white, C.yolk], [C.yolk, C.white, C.pink], [C.red, C.yolk, C.white]][k]); } g.fillStyle = C.green; for (const [x, y, a] of [[116, 116, 0.78], [108, 78, 0.2], [78, 108, 1.37]]) { g.beginPath(); g.ellipse(x, y, 32, 11, a, 0, 7); g.fill(); } });
    for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { c.save(); c.translate(sx < 0 ? W : 0, sy < 0 ? H : 0); c.scale(sx, sy); c.drawImage(corner, 0, 0); c.restore(); }
  },
  instant(c) { wash(c, 'saturation', '#b9a58c', 0.3); wash(c, 'multiply', '#ffe9c8', 0.75); wash(c, 'screen', '#3a2348', 0.75); wash(c, 'soft-light', '#ffb060', 0.35); vignette(c, 0.3); },
  studio(c) { wash(c, 'saturation', '#808080'); punch(c, 0.65); wash(c, 'multiply', '#fff1dc'); wash(c, 'screen', '#1f150d'); vignette(c, 0.75); },
  toy(c) { punch(c, 0.55, 'overlay'); wash(c, 'soft-light', '#ff4fa0', 0.22); vignette(c, 0.85); },
  cinema(c) { punch(c, 0.45); wash(c, 'screen', '#06323c', 0.7); wash(c, 'multiply', '#ffd9a0', 0.8); vignette(c, 0.45); c.fillStyle = '#000'; c.fillRect(0, 0, W, 74); c.fillRect(0, H - 74, W, 74); },
  tape(c, t) {
    c.globalCompositeOperation = 'screen'; c.globalAlpha = 0.35; c.drawImage(c.canvas, 7, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    wash(c, 'soft-light', '#3b6cff', 0.3);
    lines ??= c.createPattern(tile(4, 6, (g) => { g.fillStyle = 'rgb(0 0 0 / 0.26)'; g.fillRect(0, 0, 4, 2.5); }), 'repeat'); wash(c, 'source-over', lines!);
    if (t % 1.6 < 1) dot(c, 62, 62, 14, '#ff3b2a');
    c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 40px "Anek Latin Variable", sans-serif'; c.fillText('REC', 88, 65); c.fillText('HSH 2027', 48, H - 56);
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(W - 128, 44, 76, 38); c.fillRect(W - 50, 55, 8, 16); c.fillRect(W - 121, 51, 42, 24);
  },
  print(c) {
    wash(c, 'saturation', '#808080'); punch(c, 0.8, 'overlay');
    dots ??= c.createPattern(tile(10, 10, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 10, 10); dot(g, 5, 5, 3.4, '#6b6b6b'); }), 'repeat'); wash(c, 'overlay', dots!, 0.7);
    wash(c, 'screen', '#d3186a'); wash(c, 'multiply', '#ffe27a');
  },
};

const sprocket = (c: Ctx, x: number, y: number, r: number) => { dot(c, x, y, r, '#0c1c1e'); dot(c, x, y, r * 0.86, '#3d5357'); for (let i = 0; i < 5; i++) dot(c, x + Math.cos(i * 1.257) * r * 0.5, y + Math.sin(i * 1.257) * r * 0.5, r * 0.2, '#0c1c1e'); dot(c, x, y, r * 0.12, C.yolk); };
/** A lens set into the top plate. */
const lens = (c: Ctx, x: number, y: number, r: number, ring: string) => { dot(c, x, y, r, ring); dot(c, x, y, r * 0.8, '#0c1c1e'); dot(c, x, y, r * 0.56, '#234d72'); dot(c, x - r * 0.2, y - r * 0.22, r * 0.15, '#d9f1ff'); };
const say = (c: Ctx, text: string, x: number, y: number, px: number, color: string, align: CanvasTextAlign = 'left') => { c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.font = `800 ${px}px "Anek Latin Variable", sans-serif`; c.fillText(text, x, y); };
const bodies: Record<string, (c: Ctx) => void> = {
  plain(c) { slab(c, 150, 4, 170, 60, 18, C.red); slab(c, 0, 34, 1100, 906, 70, C.white); lens(c, 960, 92, 40, '#c9d6d8'); slab(c, 720, 70, 130, 44, 14, C.yolk); say(c, 'High School Hacks', 76, 94, 50, C.ink); },
  rickshaw(c) {
    slab(c, 160, 4, 160, 60, 18, C.yolk);
    c.save(); c.beginPath(); c.roundRect(0, 34, 1100, 906, 70); c.clip(); const t = tile(1100, 1100, (g) => hood(g, 1100, DESIGNS[0])); c.drawImage(t, 0, 0); c.restore();
    slab(c, 54, 124, 992, 752, 40, C.yolk); slab(c, 62, 132, 976, 736, 34, C.ink); lens(c, 960, 80, 42, C.yolk); slab(c, 330, 50, 440, 62, 31, C.white); say(c, 'High School Hacks', 550, 83, 42, '#cf2b14', 'center');
  },
  instant(c) {
    slab(c, 110, 0, 120, 70, 20, C.red); slab(c, 0, 34, 1100, 906, 96, '#fff3dc');
    [C.red, C.orange, C.yolk, C.green, C.teal].forEach((col, i) => { c.fillStyle = col; c.fillRect(496 + i * 22, 34, 22, 106); c.fillRect(496 + i * 22, 860, 22, 80); });
    lens(c, 944, 90, 44, '#e2d3b4'); slab(c, 690, 62, 150, 54, 14, C.ink); slab(c, 700, 70, 130, 38, 8, '#fff8c9'); say(c, 'Instant', 90, 94, 56, C.ink);
  },
  studio(c) { // a wooden box camera with brass
    slab(c, 0, 34, 1100, 906, 26, '#6b3a1c'); c.strokeStyle = 'rgb(40 18 6 / 0.45)'; c.lineWidth = 3; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(0, 60 + i * 38); c.bezierCurveTo(300, 40 + i * 38, 700, 84 + i * 38, 1100, 56 + i * 38); c.stroke(); }
    slab(c, 40, 110, 1020, 780, 18, '#c9983c'); slab(c, 52, 122, 996, 756, 12, '#2a160a'); for (const [x, y] of [[30, 64], [1070, 64], [30, 912], [1070, 912]]) { dot(c, x, y, 13, '#e2b75a'); c.fillStyle = '#7a5514'; c.fillRect(x - 9, y - 2, 18, 4); }
    slab(c, 410, 48, 280, 48, 8, '#e2b75a'); say(c, 'Studio', 550, 75, 42, '#2a160a', 'center'); slab(c, 860, 6, 60, 50, 10, '#c9983c'); dot(c, 890, 10, 24, '#e2b75a');
  },
  toy(c) { slab(c, 180, 0, 150, 70, 34, C.yolk); slab(c, 0, 34, 1100, 906, 130, C.pink); slab(c, 44, 114, 1012, 772, 60, C.yolk); for (const [x, col] of [[790, C.sky], [860, C.white], [930, C.orange]] as const) dot(c, x, 76, 25, col); say(c, 'Click!', 130, 78, 58, C.white); },
  cinema(c) { sprocket(c, 250, 64, 62); sprocket(c, 420, 58, 56); slab(c, 0, 94, 1100, 846, 34, '#22383c'); slab(c, 0, 94, 1100, 14, 7, C.red); say(c, 'Scene 64, take 1', 1030, 122, 30, C.white, 'right'); for (let i = 0; i < 17; i++) slab(c, 50 + i * 60, 884, 36, 34, 7, '#0c1c1e'); slab(c, 880, 40, 150, 58, 12, '#0c1c1e'); dot(c, 955, 68, 16, C.red); },
  tape(c) { slab(c, 120, 0, 860, 62, 28, '#5d6f73'); slab(c, 0, 34, 1100, 906, 44, '#c7d1d2'); slab(c, 0, 100, 1100, 26, 0, '#8d9ea1'); slab(c, 44, 122, 1012, 756, 22, '#15292c'); for (let i = 0; i < 9; i++) slab(c, 780 + i * 24, 56, 11, 34, 5, '#5d6f73'); say(c, 'Camcorder', 70, 76, 44, C.ink); say(c, '৬৪x zoom', 1030, 908, 38, C.ink, 'right'); slab(c, 70, 894, 110, 28, 14, C.red); for (const x of [200, 250, 300]) slab(c, x, 894, 36, 28, 8, '#8d9ea1'); },
  print(c) { slab(c, 0, 34, 1100, 906, 20, '#ffe27a'); c.save(); c.beginPath(); c.roundRect(0, 34, 1100, 906, 20); c.clip(); for (let y = 0; y < 48; y++) for (let x = 0; x < 56; x++) { const r = Math.max(0, 8.5 - y * 0.19); dot(c, x * 20 + (y % 2) * 10, 40 + y * 20, r, '#d3186a'); } c.restore(); slab(c, 330, 46, 440, 74, 0, '#ffe27a'); say(c, 'Two-ink print', 550, 87, 56, '#d3186a', 'center'); },
};
export function body(canvas: HTMLCanvasElement, id: string) {
  canvas.width = BODY.w; canvas.height = BODY.h;
  const c = canvas.getContext('2d')!;
  bodies[id](c);
  slab(c, BODY.x - 8, BODY.y - 8, W + 16, H + 16, 20, '#0c1c1e');
}
