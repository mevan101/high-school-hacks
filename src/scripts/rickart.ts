// Eight painted rickshaws. Motifs follow what Dhaka's rickshaw painters use: lotus, peacock, tiger, birds in matching
// pairs, river villages, moonlit boats and film-poster stars. Flat canvas only, so pages can draw samples without three.js.
import { C, flower } from './draw';

type Ctx = CanvasRenderingContext2D;
export interface Design { id: string; name: string; hood: string; petal: string; trim: string; body: string; pattern: keyof typeof PATTERNS; scene: keyof typeof SCENES; sky: string; band: string }

const dot = (c: Ctx, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const oval = (c: Ctx, x: number, y: number, rx: number, ry: number, color: string, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); c.fill(); };
const shape = (c: Ctx, color: string, pts: number[]) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.fill(); };
const mirrored = (c: Ctx, draw: () => void) => { for (const s of [1, -1]) { c.save(); c.scale(s, 1); draw(); c.restore(); } };
export function star(c: Ctx, x: number, y: number, r: number, color: string, n = 5, deep = 0.45) {
  c.fillStyle = color; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r * deep : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.fill();
}
export function lotus(c: Ctx, x: number, y: number, r: number, outer = C.pink, inner = C.white, heart = C.yolk) {
  c.save(); c.translate(x, y);
  for (const [n, len, wide, color] of [[7, 1, 0.23, outer], [5, 0.74, 0.17, inner]] as const) for (let i = 0; i < n; i++) {
    c.save(); c.rotate((i / (n - 1) - 0.5) * 2.7); c.fillStyle = color;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-r * wide * 1.7, -r * len * 0.55, 0, -r * len); c.quadraticCurveTo(r * wide * 1.7, -r * len * 0.55, 0, 0); c.fill();
    c.restore();
  }
  dot(c, 0, -r * 0.08, r * 0.17, heart); c.restore();
}

/* Hood appliqué, tiled over a square */
const PATTERNS = {
  flowers(c: Ctx, w: number, d: Design) {
    for (let x = 0; x < 4; x++) for (let y = 0; y < 5; y++) {
      const cx = ((x + 0.5) * w) / 4, cy = ((y + 0.5) * w) / 5, r = w / 13, odd = (x + y) % 2;
      dot(c, cx, cy, r * 1.32, d.trim); dot(c, cx, cy, r * 1.14, odd ? C.white : C.teal);
      flower(c, cx, cy, r * 1.08, [d.petal, odd ? C.yolk : C.white, C.yolk]);
    }
    for (let x = 1; x < 4; x++) for (let y = 0; y < 26; y++) dot(c, (x * w) / 4, ((y + 0.5) * w) / 26, w / 200, C.white);
  },
  feathers(c: Ctx, w: number, d: Design) {
    const s = w / 6;
    for (let y = 7; y >= -1; y--) for (let x = -1; x < 7; x++) {
      const cx = (x + (y % 2 ? 0.5 : 0) + 0.5) * s, cy = (y * 0.86 + 0.5) * s;
      dot(c, cx, cy, s * 0.6, d.trim); dot(c, cx, cy, s * 0.53, C.green); dot(c, cx, cy + s * 0.1, s * 0.34, C.orange);
      dot(c, cx, cy + s * 0.14, s * 0.24, C.sky); dot(c, cx, cy + s * 0.18, s * 0.14, d.hood);
    }
  },
  stripes(c: Ctx, w: number, d: Design) {
    // a tiger's coat: broken curved stripes, thick in the middle
    const s = w / 6;
    for (let y = 0; y < 9; y++) for (let x = -1; x < 6; x++) {
      const px = (x + (y % 2) * 0.5) * s * 1.05, py = (y + 0.5) * (w / 9);
      c.fillStyle = y % 3 === 1 ? C.white : C.ink; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + s * 0.5, py - s * 0.42, px + s * 0.98, py + s * 0.05); c.quadraticCurveTo(px + s * 0.5, py + s * 0.02, px, py); c.fill();
    }
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) { const cx = ((x + 0.5) * w) / 3, cy = ((y + 0.5) * w) / 3; dot(c, cx, cy, w / 15, d.trim); flower(c, cx, cy, w / 17, [d.petal, C.white, C.yolk]); }
  },
  diamonds(c: Ctx, w: number, d: Design) {
    const s = w / 6;
    for (let y = 0; y <= 6; y++) for (let x = 0; x <= 6; x++) {
      const cx = x * s, cy = y * s, r = s * 0.5, col = [d.petal, d.trim, C.white][(x + y * 2) % 3];
      shape(c, col, [cx, cy - r, cx + r, cy, cx, cy + r, cx - r, cy]);
      shape(c, d.hood, [cx, cy - r * 0.66, cx + r * 0.66, cy, cx, cy + r * 0.66, cx - r * 0.66, cy]);
      star(c, cx, cy, r * 0.42, d.trim, 4, 0.4);
    }
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) dot(c, (x + 0.5) * s, (y + 0.5) * s, s * 0.13, C.white);
  },
  lotuses(c: Ctx, w: number, d: Design) {
    const s = w / 4;
    for (let y = 0; y < 5; y++) {
      const top = (y * w) / 5;
      c.fillStyle = y % 2 ? d.trim : d.hood; c.fillRect(0, top, w, w / 5);
      for (let x = 0; x < 4; x++) lotus(c, (x + (y % 2 ? 0.5 : 0.25) + 0.12) * s, top + w * 0.165, s * 0.5, d.petal, C.white);
      for (let x = 0; x < 32; x++) dot(c, ((x + 0.5) * w) / 32, top, w / 110, C.white);
    }
  },
  stars(c: Ctx, w: number, d: Design) {
    for (let x = 0; x < 4; x++) for (let y = 0; y < 5; y++) {
      const cx = (x + 0.5) * (w / 4), cy = (y + 0.5) * (w / 5), big = (x + y) % 2 === 0;
      if (big) { star(c, cx, cy, w / 10.5, d.trim, 12, 0.72); dot(c, cx, cy, w / 17, d.petal); }
      star(c, cx, cy, w / (big ? 21 : 13), big ? C.white : d.petal);
    }
  },
  vines(c: Ctx, w: number, d: Design) {
    const s = w / 5;
    for (let x = 0; x < 5; x++) {
      const cx = (x + 0.5) * s; c.strokeStyle = d.trim; c.lineWidth = w / 80; c.beginPath();
      for (let y = 0; y <= w; y += 8) c.lineTo(cx + Math.sin((y / w) * Math.PI * 6) * s * 0.24, y);
      c.stroke();
      for (let k = 0; k < 12; k++) { const y = ((k + 0.5) / 12) * w, side = k % 2 ? 1 : -1, px = cx + Math.sin((y / w) * Math.PI * 6) * s * 0.24; oval(c, px + side * s * 0.17, y, s * 0.16, s * 0.075, C.green === d.hood ? C.white : '#4fb884', side * -0.6); }
      for (let k = 0; k < 6; k++) flower(c, cx + (k % 2 ? 1 : -1) * s * 0.2, ((k + 0.25) / 6) * w, s * 0.25, [d.petal, C.white, C.yolk]);
    }
  },
  scales(c: Ctx, w: number, d: Design) {
    const s = w / 8, cols = [d.petal, d.trim, C.white, C.sky];
    for (let y = 11; y >= -1; y--) for (let x = -1; x < 9; x++) { const cx = (x + (y % 2 ? 0.5 : 0) + 0.5) * s, cy = y * s * 0.76; dot(c, cx, cy, s * 0.56, C.white); dot(c, cx, cy, s * 0.49, cols[(((x + y) % 4) + 4) % 4]); dot(c, cx, cy + s * 0.2, s * 0.12, d.hood); }
  },
};
export function hood(c: Ctx, w: number, d: Design) { c.fillStyle = d.hood; c.fillRect(0, 0, w, w); PATTERNS[d.pattern](c, w, d); }

/* Paintings for the tin backboard, 768 x 336 */
const W = 768, H = 336;
function water(c: Ctx, top: number, color = '#2a86c8') {
  c.fillStyle = color; c.fillRect(0, top, W, H - top);
  c.strokeStyle = C.white; c.lineWidth = 5; c.lineCap = 'round';
  for (const [x, y] of [[80, 24], [330, 46], [560, 20], [660, 60], [200, 66]]) if (top + y < H - 6) { c.beginPath(); c.moveTo(x, top + y); c.lineTo(x + 64, top + y); c.stroke(); }
}
function palm(c: Ctx, x: number, y: number, k = 1, trunk = '#7a4320', leaf = '#0a6b46') {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; c.strokeStyle = trunk; c.lineWidth = 12;
  c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(-26, -76, 0, -140); c.stroke(); c.strokeStyle = leaf; c.lineWidth = 15;
  for (const a of [-2.9, -2.2, -1.5, -0.8, -0.1, 0.5, 2.6]) { c.beginPath(); c.moveTo(0, -140); c.quadraticCurveTo(Math.cos(a) * 46, -152 + Math.sin(a) * 40, Math.cos(a) * 78, -124 + Math.sin(a) * 40); c.stroke(); }
  c.restore();
}
function boat(c: Ctx, x: number, y: number, k: number, sail: string, hull = '#5a2d17') {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = hull; c.beginPath(); c.moveTo(-90, -14); c.quadraticCurveTo(0, 42, 92, -20); c.quadraticCurveTo(0, 14, -90, -14); c.fill();
  c.fillRect(-4, -118, 7, 120); c.fillStyle = sail; c.beginPath(); c.moveTo(6, -4); c.quadraticCurveTo(78, -48, 8, -118); c.fill(); c.restore();
}
function hut(c: Ctx, x: number, y: number) { c.fillStyle = '#c4722e'; c.fillRect(x, y - 52, 74, 52); shape(c, C.yolk, [x - 20, y - 46, x + 37, y - 100, x + 94, y - 46]); c.fillStyle = C.ink; c.fillRect(x + 28, y - 32, 20, 32); }
export function tigerFace(c: Ctx, r: number) {
  for (const s of [-1, 1]) { dot(c, s * r * 0.68, -r * 0.7, r * 0.3, C.orange); dot(c, s * r * 0.68, -r * 0.7, r * 0.16, C.pink); }
  oval(c, 0, 0, r, r * 0.92, C.orange);
  for (const s of [-1, 1]) {
    oval(c, s * r * 0.42, -r * 0.24, r * 0.24, r * 0.26, C.white); dot(c, s * r * 0.4, -r * 0.2, r * 0.13, C.ink); dot(c, s * r * 0.44, -r * 0.26, r * 0.045, C.white);
    for (const [y, l] of [[-0.02, 0.34], [0.2, 0.36], [0.42, 0.28]]) shape(c, C.ink, [s * r * 0.98, r * (y - 0.07), s * r * (0.98 - l), r * y, s * r * 0.94, r * (y + 0.07)]);
    oval(c, s * r * 0.2, r * 0.36, r * 0.29, r * 0.24, C.white);
  }
  for (const x of [-0.2, 0, 0.2]) shape(c, C.ink, [r * (x - 0.06), -r * 0.9, r * (x + 0.06), -r * 0.9, r * x * 0.7, -r * (x ? 0.56 : 0.46)]);
  oval(c, 0, r * 0.17, r * 0.15, r * 0.1, C.pink);
  c.strokeStyle = C.ink; c.lineWidth = r * 0.045; c.lineCap = 'round';
  c.beginPath(); c.arc(-r * 0.15, r * 0.36, r * 0.15, 0.1, 2.6); c.stroke(); c.beginPath(); c.arc(r * 0.15, r * 0.36, r * 0.15, 0.55, 3.04); c.stroke();
}
export function peacock(c: Ctx, k: number) {
  c.save(); c.scale(k, k);
  for (let i = 0; i < 11; i++) { c.save(); c.rotate((i / 10 - 0.5) * 3); oval(c, 0, -92, 17, 82, i % 2 ? C.green : '#0a6b46'); dot(c, 0, -146, 21, C.yolk); dot(c, 0, -144, 14, '#1f5fbf'); dot(c, 0, -141, 7, C.pink); c.restore(); }
  oval(c, 0, -6, 32, 50, '#1f5fbf'); c.fillStyle = '#1f5fbf'; c.fillRect(-11, -84, 22, 60); dot(c, 0, -90, 20, '#1f5fbf');
  for (const s of [-1, 1]) { dot(c, s * 8, -93, 5, C.white); dot(c, s * 8, -93, 2.6, C.ink); }
  shape(c, C.yolk, [-6, -84, 6, -84, 0, -71]);
  for (const x of [-10, 0, 10]) { c.strokeStyle = C.yolk; c.lineWidth = 3; c.beginPath(); c.moveTo(x * 0.4, -108); c.lineTo(x, -126); c.stroke(); dot(c, x, -128, 4, C.yolk); }
  c.restore();
}
/** Doel, the magpie robin, Bangladesh's national bird. */
export function doel(c: Ctx) {
  shape(c, C.ink, [-24, 6, -86, -38, -70, -46, -14, -14]); oval(c, 0, 0, 40, 25, C.ink, 0.1); oval(c, 7, 12, 29, 15, C.white, 0.1);
  dot(c, 34, -21, 18, C.ink); shape(c, C.ink, [49, -26, 68, -20, 49, -16]); dot(c, 39, -24, 4, C.white); shape(c, C.white, [-26, -6, 16, -9, -8, 5]);
  c.strokeStyle = C.ink; c.lineWidth = 4; for (const x of [-3, 9]) { c.beginPath(); c.moveTo(x, 22); c.lineTo(x + 2, 40); c.stroke(); }
}
const SCENES = {
  village(c: Ctx, d: Design) {
    dot(c, 384, 200, 74, C.red); oval(c, 150, 80, 120, 15, '#ff8f57'); oval(c, 610, 64, 140, 15, '#ff8f57');
    c.fillStyle = C.green; c.beginPath(); c.moveTo(0, 212); c.quadraticCurveTo(180, 166, 330, 218); c.quadraticCurveTo(540, 174, W, 206); c.lineTo(W, 250); c.lineTo(0, 250); c.fill();
    water(c, 238); hut(c, 86, 224); hut(c, 206, 224); palm(c, 656, 224); boat(c, 470, 292, 0.85, d.petal);
  },
  peacocks(c: Ctx) {
    c.fillStyle = C.green; c.beginPath(); c.moveTo(0, 270); c.quadraticCurveTo(384, 214, W, 270); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    for (const x of [196, 572]) { c.save(); c.translate(x, 254); peacock(c, 1.28); c.restore(); }
    lotus(c, 384, 306, 96); for (const x of [60, 708]) flower(c, x, 292, 34);
  },
  tiger(c: Ctx) {
    dot(c, 384, 172, 178, C.yolk); for (let i = 0; i < 18; i++) { c.save(); c.translate(384, 172); c.rotate((i / 18) * Math.PI * 2); shape(c, C.red, [-13, -178, 13, -178, 0, -360]); c.restore(); }
    for (let i = 0; i < 15; i++) { const x = i * 56; oval(c, x, 332, 13, 84 + (i % 3) * 26, i % 2 ? C.green : '#0a6b46', (i % 2 ? 1 : -1) * 0.2); }
    c.save(); c.translate(384, 178); tigerFace(c, 138); c.restore(); flower(c, 92, 84, 52); flower(c, 676, 84, 52);
  },
  moon(c: Ctx, d: Design) {
    dot(c, 566, 92, 58, C.white); for (const [x, y, r] of [[80, 60, 9], [190, 116, 6], [290, 44, 8], [410, 104, 6], [470, 36, 7], [690, 58, 8], [716, 150, 6], [120, 170, 6]]) star(c, x, y, r * 1.8, C.yolk);
    c.fillStyle = '#0b1c3f'; c.beginPath(); c.moveTo(0, 218); c.quadraticCurveTo(260, 160, 470, 220); c.lineTo(W, 206); c.lineTo(W, 250); c.lineTo(0, 250); c.fill();
    water(c, 238, '#1b4f8f'); c.fillStyle = 'rgb(255 250 240 / 0.5)'; for (let i = 0; i < 5; i++) c.fillRect(566 - 46 + i * 7, 250 + i * 17, 92 - i * 14, 7);
    palm(c, 74, 232, 1, '#0b1c3f', '#0b1c3f'); palm(c, 136, 232, 0.74, '#0b1c3f', '#0b1c3f'); boat(c, 300, 284, 1.15, d.petal, C.ink); boat(c, 676, 256, 0.5, C.white, C.ink);
  },
  lotuspond(c: Ctx) {
    water(c, 150, '#1f8f98');
    for (const [x, y, r] of [[110, 292, 88], [656, 292, 88], [262, 238, 54], [506, 238, 54]]) oval(c, x, y, r, r * 0.3, '#0a6b46');
    lotus(c, 384, 300, 190, C.pink, C.white); lotus(c, 116, 288, 100, C.white, C.pink); lotus(c, 652, 288, 100, C.white, C.pink);
    dot(c, 384, 66, 40, C.red);
  },
  cinema(c: Ctx, d: Design) {
    for (let i = 0; i < 24; i++) { c.save(); c.translate(384, 330); c.rotate(((i - 11.5) / 24) * Math.PI); shape(c, i % 2 ? d.hood : C.yolk, [-34, -720, 34, -720, 0, 0]); c.restore(); }
    // two film heroes, as pegs
    for (const [x, body, hair, s] of [[250, C.pink, C.ink, 1], [518, '#1f5fbf', '#3a2318', -1]] as const) {
      c.save(); c.translate(x, 0); shape(c, body, [-92, H, -48, 218, 48, 218, 92, H]); dot(c, 0, 148, 82, '#cf9259');
      c.fillStyle = hair; c.beginPath(); c.arc(0, 142, 87, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(s * 20, 104, -84, 138); c.fill();
      if (s > 0) { oval(c, -80, 172, 22, 66, hair, 0.1); oval(c, 80, 172, 22, 66, hair, -0.1); flower(c, 66, 88, 32); }
      c.fillStyle = C.ink; if (s < 0) { for (const e of [-31, 31]) { c.beginPath(); c.roundRect(e - 25, 132, 50, 32, 12); c.fill(); } c.fillRect(-20, 138, 40, 7); } else for (const e of [-28, 28]) oval(c, e, 152, 9, 12, C.ink);
      c.strokeStyle = C.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 172, 27, 0.4, Math.PI - 0.4); c.stroke(); c.restore();
    }
    star(c, 384, 82, 56, C.red); star(c, 384, 82, 34, C.yolk);
  },
  birds(c: Ctx) {
    dot(c, 384, 168, 128, C.yolk); dot(c, 384, 168, 106, C.red); flower(c, 384, 168, 92, [C.white, C.pink, C.yolk]);
    c.save(); c.translate(384, 0);
    mirrored(c, () => {
      c.strokeStyle = '#7a4320'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(384, 266); c.quadraticCurveTo(250, 236, 128, 262); c.stroke();
      for (const [x, y, a] of [[330, 236, -0.6], [292, 270, 0.5], [178, 274, 0.4], [352, 280, 0.5]]) oval(c, x, y, 28, 12, C.green, a);
      flower(c, 352, 60, 44); flower(c, 150, 306, 26);
      c.save(); c.translate(238, 176); c.scale(-1.45, 1.45); doel(c); c.restore();
    });
    c.restore();
  },
  city(c: Ctx) {
    dot(c, 610, 96, 56, C.red);
    [[0, 150, 96], [90, 90, 84], [170, 176, 104], [470, 164, 92], [556, 108, 88], [640, 178, 128]].forEach(([x, y, w], i) => {
      c.fillStyle = [C.pink, '#1f5fbf', C.orange, C.teal, C.pink, C.orange][i]; c.fillRect(x, y, w, H - y);
      c.fillStyle = C.yolk; for (let a = x + 14; a < x + w - 14; a += 27) for (let b = y + 16; b < H - 60; b += 32) c.fillRect(a, b, 14, 18);
    });
    // Curzon Hall style: red brick, arches, a little dome each side
    c.fillStyle = '#b8321f'; c.fillRect(272, 150, 200, 190); c.fillStyle = C.white; c.fillRect(264, 142, 216, 13);
    for (const x of [290, 454]) { c.fillStyle = '#b8321f'; c.fillRect(x - 18, 104, 36, 44); c.fillStyle = C.white; c.beginPath(); c.arc(x, 106, 22, Math.PI, 0); c.fill(); }
    for (let i = 0; i < 4; i++) for (const y of [196, 276]) { const x = 296 + i * 50; c.fillStyle = i % 2 ? C.yolk : C.white; c.beginPath(); c.arc(x, y, 15, Math.PI, 0); c.lineTo(x + 15, y + 34); c.lineTo(x - 15, y + 34); c.fill(); }
    c.fillStyle = C.ink; c.fillRect(0, 306, W, 30); c.fillStyle = C.white; for (let i = 0; i < 10; i++) c.fillRect(18 + i * 80, 318, 42, 6);
  },
};
export function scene(c: Ctx, d: Design) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.fillStyle = d.sky; c.fillRect(0, 0, W, H); SCENES[d.scene](c, d); c.restore(); }

/** The painted tin backboard, 768 x 480: a picture and a name band. */
export function backboard(c: Ctx, name: string, d: Design) {
  const w = 768, h = 480;
  scene(c, d);
  c.fillStyle = d.band; c.fillRect(0, 342, w, 138); c.fillStyle = C.yolk; c.fillRect(0, 336, w, 12);
  flower(c, 74, 414, 50); flower(c, w - 74, 414, 50);
  c.fillStyle = C.white; c.textAlign = 'center'; c.textBaseline = 'middle';
  let px = 104;
  do c.font = `800 ${px}px "Anek Bangla Variable", sans-serif`; while (c.measureText(name).width > 500 && (px -= 6) > 40);
  c.fillText(name, w / 2, 424);
  c.strokeStyle = C.yolk; c.lineWidth = 22; c.strokeRect(0, 0, w, h);
}

/** `band` carries white text, so it is always dark enough for it. */
export const DESIGNS: Design[] = [
  { id: 'village', name: 'Village', hood: C.red, petal: C.pink, trim: C.yolk, body: C.red, pattern: 'flowers', scene: 'village', sky: '#ffb43a', band: '#cf2b14' },
  { id: 'peacock', name: 'Peacock', hood: '#1f5fbf', petal: C.pink, trim: C.yolk, body: '#1f5fbf', pattern: 'feathers', scene: 'peacocks', sky: '#ffd86b', band: '#1f5fbf' },
  { id: 'tiger', name: 'Tiger', hood: C.orange, petal: C.red, trim: C.yolk, body: C.green, pattern: 'stripes', scene: 'tiger', sky: C.orange, band: '#075c43' },
  { id: 'lotus', name: 'Lotus', hood: '#d3186a', petal: C.pink, trim: '#ffd1dc', body: '#d3186a', pattern: 'lotuses', scene: 'lotuspond', sky: '#ffd1dc', band: '#d3186a' },
  { id: 'moon', name: 'Moonlight', hood: '#1d2f63', petal: C.orange, trim: C.yolk, body: '#1d2f63', pattern: 'stars', scene: 'moon', sky: '#1d2f63', band: '#1d2f63' },
  { id: 'cinema', name: 'Cinema', hood: '#6d2a8c', petal: C.pink, trim: C.yolk, body: '#6d2a8c', pattern: 'diamonds', scene: 'cinema', sky: C.orange, band: '#6d2a8c' },
  { id: 'doel', name: 'Doel birds', hood: C.green, petal: C.orange, trim: C.white, body: C.green, pattern: 'vines', scene: 'birds', sky: '#bfe8cf', band: '#075c43' },
  { id: 'dhaka', name: 'Dhaka city', hood: C.teal, petal: C.orange, trim: C.yolk, body: C.orange, pattern: 'scales', scene: 'city', sky: C.sky, band: '#0b6b74' },
];
/** Little sample for a picker: the painting, with a strip of hood above it. */
export function sample(canvas: HTMLCanvasElement, d: Design) {
  const c = canvas.getContext('2d')!, w = canvas.width, h = canvas.height, t = document.createElement('canvas');
  t.width = t.height = 512; hood(t.getContext('2d')!, 512, d);
  c.drawImage(t, 0, 0, 512, 512 * ((h - w * 0.4375) / w), 0, 0, w, h - w * 0.4375);
  c.save(); c.translate(0, h - w * 0.4375); c.scale(w / W, w / W); scene(c, d); c.restore();
}
