// Carrom on a board drawn to the official proportions, with slightly larger pieces so they are easy to see on a phone.
// A quick board: six coins each. The queen counts as one of yours. First to six wins.
import { $, $$, sharp, at, best, buzz, report, type Game } from './kit';
import { petals, word } from '../fx';
import { C, flower } from '../draw';
import { sound } from '../sound';

const SIZE = 740, COIN = 19, STRIKER = 25, POCKET = 32, LINE = 118, REACH = 218, EDGE = 64, ALL = SIZE + EDGE * 2;
const SLOW = 900, FAST = 2250, STEP = 1 / 240, GOAL = 6;
type Kind = 'light' | 'dark' | 'queen' | 'striker';
interface Disc { kind: Kind; x: number; y: number; vx: number; vy: number; r: number; m: number; in: number }
const pockets = [[24, 24], [SIZE - 24, 24], [24, SIZE - 24], [SIZE - 24, SIZE - 24]];
const disc = (kind: Kind, x: number, y: number): Disc => ({ kind, x, y, vx: 0, vy: 0, r: kind === 'striker' ? STRIKER : COIN, m: kind === 'striker' ? 2.5 : 1, in: 0 });

function rack() {
  const mid = SIZE / 2, d = [disc('queen', mid, mid)], gap = COIN * 2 + 0.6;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2;
    d.push(disc(i % 2 ? 'dark' : 'light', mid + Math.cos(a) * gap, mid + Math.sin(a) * gap));
    d.push(disc(i % 2 ? 'light' : 'dark', mid + Math.cos(a + Math.PI / 6) * gap * 1.733, mid + Math.sin(a + Math.PI / 6) * gap * 1.733));
  }
  return d;
}

export async function init(): Promise<Game> {
  const canvas = $<HTMLCanvasElement>('#carrom-board'), slide = $<HTMLInputElement>('#carrom-slide'), say = $('#carrom-say');
  let discs = rack(), striker = disc('striker', SIZE / 2, SIZE - LINE), turn = 0, two = false, score = [0, 0], potted: Kind[] = [];
  let state: 'aim' | 'rolling' | 'thinking' | 'over' = 'aim', angle = -Math.PI / 2, power = 0, pull: { x: number; y: number } | null = null, keys = false;
  let frame = 0, last = 0, timer = 0, skill = 1, trail: [number, number][] = [];
  /** How far off the computer aims, by level. */
  const SHAKE = [0, 0.2, 0.06, 0.012];
  const kindOf = (p: number): Kind => (p ? 'dark' : 'light');
  const who = (p: number) => (two ? `Player ${p + 1}` : p ? 'The computer' : 'You');
  const baseline = () => (turn ? LINE : SIZE - LINE);

  const c = sharp(canvas, ALL, ALL, () => draw());
  const board = (() => { // the board never changes, so it is painted once
    const b = document.createElement('canvas'); b.width = b.height = ALL * 1.5;
    const g = b.getContext('2d')!; g.scale(1.5, 1.5);
    g.fillStyle = '#7a3b1c'; g.beginPath(); g.roundRect(0, 0, ALL, ALL, 34); g.fill();
    g.fillStyle = '#98502a'; g.beginPath(); g.roundRect(10, 10, ALL - 20, ALL - 20, 26); g.fill();
    for (let i = 0; i < 9; i++) for (const [x, y] of [[84 + i * 87.5, 32], [84 + i * 87.5, ALL - 32], [32, 84 + i * 87.5], [ALL - 32, 84 + i * 87.5]]) flower(g, x, y, 17, [C.pink, C.white, C.yolk]);
    g.translate(EDGE, EDGE);
    g.fillStyle = '#f0c98b'; g.fillRect(0, 0, SIZE, SIZE);
    g.strokeStyle = 'rgb(160 96 40 / 0.16)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { g.beginPath(); g.moveTo(0, i * 29 + 8); g.bezierCurveTo(230, i * 29 - 12, 470, i * 29 + 30, SIZE, i * 29 + 4); g.stroke(); }
    g.fillStyle = '#20110a'; for (const [x, y] of pockets) { g.beginPath(); g.arc(x, y, POCKET, 0, 7); g.fill(); }
    g.strokeStyle = C.ink;
    for (let s = 0; s < 4; s++) {
      g.save(); g.translate(SIZE / 2, SIZE / 2); g.rotate((s * Math.PI) / 2); g.translate(-SIZE / 2, -SIZE / 2);
      g.lineWidth = 5; g.beginPath(); g.moveTo(135, SIZE - 102); g.lineTo(SIZE - 135, SIZE - 102); g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(135, SIZE - 134); g.lineTo(SIZE - 135, SIZE - 134); g.stroke();
      for (const x of [151, SIZE - 151]) { g.fillStyle = '#f0c98b'; g.beginPath(); g.arc(x, SIZE - LINE, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = C.red; g.beginPath(); g.arc(x, SIZE - LINE, 12, 0, 7); g.fill(); }
      g.lineWidth = 2.5; g.beginPath(); g.moveTo(84, SIZE - 84); g.lineTo(224, SIZE - 224); g.stroke(); g.beginPath(); g.arc(216, SIZE - 216, 27, -2.6, 1); g.stroke();
      g.fillStyle = C.ink; g.beginPath(); g.moveTo(72, SIZE - 72); g.lineTo(96, SIZE - 82); g.lineTo(82, SIZE - 96); g.fill();
      g.restore();
    }
    g.lineWidth = 4; g.beginPath(); g.arc(SIZE / 2, SIZE / 2, 85, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(SIZE / 2, SIZE / 2, 78, 0, 7); g.stroke();
    flower(g, SIZE / 2, SIZE / 2, 74, [C.red, C.yolk, C.white]);
    return b;
  })();

  function piece(d: Disc) {
    const k = d.in ? Math.max(0, 1 - d.in) : 1, r = d.r * (0.55 + 0.45 * k), [rim, face, line] = { light: ['#d8b98a', '#fff3d9', '#c79b62'], dark: ['#0b1719', '#2c4246', '#7f979b'], queen: ['#8c0f42', C.pink, C.white], striker: ['#12408a', '#2f6fd0', C.white] }[d.kind];
    c.globalAlpha = k;
    c.fillStyle = 'rgb(60 28 8 / 0.3)'; c.beginPath(); c.arc(d.x + 4, d.y + 6, r, 0, 7); c.fill();
    c.fillStyle = rim; c.beginPath(); c.arc(d.x, d.y, r, 0, 7); c.fill();
    c.fillStyle = face; c.beginPath(); c.arc(d.x, d.y - 1.5, r * 0.88, 0, 7); c.fill();
    c.strokeStyle = line; c.lineWidth = 1.8; c.beginPath(); c.arc(d.x, d.y - 1.5, r * 0.6, 0, 7); c.stroke();
    if (d.kind === 'striker') flower(c, d.x, d.y - 1.5, r * 0.56, [C.white, C.yolk, C.pink]);
    c.globalAlpha = 1;
  }
  /** Where the striker's centre first meets something along the aim. */
  function reach() {
    const dx = Math.cos(angle), dy = Math.sin(angle), R = STRIKER + COIN;
    let far = Math.min(dx > 0 ? (SIZE - STRIKER - striker.x) / dx : dx < 0 ? (STRIKER - striker.x) / dx : 1e9, dy > 0 ? (SIZE - STRIKER - striker.y) / dy : dy < 0 ? (STRIKER - striker.y) / dy : 1e9), hit: Disc | null = null;
    for (const d of discs) if (!d.in) {
      const ox = d.x - striker.x, oy = d.y - striker.y, along = ox * dx + oy * dy, off = Math.abs(ox * dy - oy * dx);
      if (along > 0 && off < R) { const t = along - Math.sqrt(R * R - off * off); if (t < far) { far = t; hit = d; } }
    }
    return { x: striker.x + dx * far, y: striker.y + dy * far, hit };
  }
  function draw() {
    c.drawImage(board, 0, 0, ALL, ALL);
    c.save(); c.translate(EDGE, EDGE);
    trail.forEach(([x, y], i) => { c.globalAlpha = (i / trail.length) * 0.3; c.fillStyle = '#2f6fd0'; c.beginPath(); c.arc(x, y, STRIKER * (0.3 + 0.6 * (i / trail.length)), 0, 7); c.fill(); });
    c.globalAlpha = 1;
    if (state === 'aim' && power > 0) {
      const to = reach();
      c.strokeStyle = C.ink; c.lineWidth = 4; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(striker.x, striker.y); c.lineTo(to.x, to.y); c.stroke(); c.setLineDash([]);
      c.lineWidth = 3; c.beginPath(); c.arc(to.x, to.y, STRIKER, 0, 7); c.stroke();
      if (to.hit) { const a = Math.atan2(to.hit.y - to.y, to.hit.x - to.x); c.strokeStyle = C.red; c.lineWidth = 5; c.beginPath(); c.moveTo(to.hit.x, to.hit.y); c.lineTo(to.hit.x + Math.cos(a) * 78, to.hit.y + Math.sin(a) * 78); c.stroke(); }
      // the pull behind the striker shows how hard the shot is
      c.strokeStyle = power > 0.8 ? C.red : power > 0.4 ? C.orange : C.green; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(striker.x - Math.cos(angle) * 34, striker.y - Math.sin(angle) * 34); c.lineTo(striker.x - Math.cos(angle) * (34 + power * 74), striker.y - Math.sin(angle) * (34 + power * 74)); c.stroke(); c.lineCap = 'butt';
    }
    for (const d of discs) piece(d);
    if (state !== 'over') piece(striker);
    if (state === 'aim' && !power) { c.strokeStyle = C.white; c.lineWidth = 4; c.beginPath(); c.arc(striker.x, striker.y, STRIKER + 7, 0, 7); c.stroke(); }
    c.restore();
  }

  function physics() {
    const live = [striker, ...discs].filter((d) => !d.in);
    for (const d of live) {
      const v = Math.hypot(d.vx, d.vy);
      if (!v) continue;
      const k = Math.max(0, v - SLOW * STEP) / v;
      d.vx *= k; d.vy *= k; d.x += d.vx * STEP; d.y += d.vy * STEP;
      if (pockets.some(([x, y]) => Math.hypot(d.x - x, d.y - y) < POCKET * 0.86)) { d.in = 0.001; d.vx = d.vy = 0; potted.push(d.kind); sound.drop(); buzz(25); celebrate(d); continue; }
      const near = pockets.some(([x, y]) => Math.hypot(d.x - x, d.y - y) < POCKET + d.r * 0.4);
      if (near) continue; // the frame opens at the pocket
      if (d.x < d.r || d.x > SIZE - d.r) { d.x = Math.max(d.r, Math.min(SIZE - d.r, d.x)); if (Math.abs(d.vx) > 60) sound.knock(0.3); d.vx *= -0.78; }
      if (d.y < d.r || d.y > SIZE - d.r) { d.y = Math.max(d.r, Math.min(SIZE - d.r, d.y)); if (Math.abs(d.vy) > 60) sound.knock(0.3); d.vy *= -0.78; }
    }
    for (const d of live) { d.x = Math.max(6, Math.min(SIZE - 6, d.x)); d.y = Math.max(6, Math.min(SIZE - 6, d.y)); }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j], dx = b.x - a.x, dy = b.y - a.y, gap = Math.hypot(dx, dy) || 0.01, over = a.r + b.r - gap;
      if (over <= 0 || a.in || b.in) continue;
      const nx = dx / gap, ny = dy / gap, m = a.m + b.m, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      a.x -= (nx * over * b.m) / m; a.y -= (ny * over * b.m) / m; b.x += (nx * over * a.m) / m; b.y += (ny * over * a.m) / m;
      if (v <= 0) continue;
      const p = (1.93 * v) / m; a.vx -= p * b.m * nx; a.vy -= p * b.m * ny; b.vx += p * a.m * nx; b.vy += p * a.m * ny;
      if (v > 90) sound.knock(Math.min(1, v / 1500));
    }
  }
  function celebrate(d: Disc) {
    if (d.kind === 'striker') return;
    const r = canvas.getBoundingClientRect(), x = r.left + ((d.x + EDGE) / ALL) * r.width, y = r.top + ((d.y + EDGE) / ALL) * r.height;
    petals(x, y, d.kind === 'queen' ? 34 : 14); if (d.kind === 'queen') word('Queen!', x + (d.x < SIZE / 2 ? 70 : -70), y, 44);
  }
  function loop(now: number) {
    frame = 0;
    const steps = Math.min(24, Math.round((now - last) / 1000 / STEP)); // a stall slows the shot down, never skips part of it
    last = now;
    for (let i = 0; i < steps; i++) physics();
    for (const d of [...discs, striker]) if (d.in) d.in += steps * STEP * 5;
    if (!striker.in && Math.hypot(striker.vx, striker.vy) > 120) trail.push([striker.x, striker.y]); else trail.shift();
    if (trail.length > 16) trail.shift();
    draw();
    if ([striker, ...discs].some((d) => (d.in && d.in < 1) || (!d.in && (d.vx || d.vy)))) frame = requestAnimationFrame(loop); else settle();
  }
  /** The closest free place on the baseline to where the player wants the striker. */
  function place(x: number) {
    const y = baseline(), free = (px: number) => discs.every((d) => d.in || Math.hypot(d.x - px, d.y - y) > d.r + STRIKER + 0.5), want = Math.max(-REACH, Math.min(REACH, x - SIZE / 2));
    let px = SIZE / 2 + want;
    for (let k = 0; k <= REACH * 2 && !free(px); k += 4) for (const s of [1, -1]) { const q = SIZE / 2 + want + s * k; if (Math.abs(q - SIZE / 2) <= REACH && free(q)) { px = q; break; } }
    striker = disc('striker', px, y);
  }
  function giveBack(kind: Kind) {
    for (let k = 0; k < 400; k++) { const a = k * 2.4, r = Math.sqrt(k) * 9, x = SIZE / 2 + Math.cos(a) * r, y = SIZE / 2 + Math.sin(a) * r; if (discs.every((d) => d.in || Math.hypot(d.x - x, d.y - y) > COIN * 2 + 1)) { discs.push(disc(kind, x, y)); return; } }
  }
  function show() {
    $('#carrom-a').textContent = `${who(0)}: ${score[0]}`; $('#carrom-b').textContent = `${two ? 'Player 2' : 'Computer'}: ${score[1]}`;
    $('#carrom-a').classList.toggle('on', !turn && state !== 'over'); $('#carrom-b').classList.toggle('on', !!turn && state !== 'over');
    slide.disabled = state !== 'aim'; $<HTMLButtonElement>('#carrom-shoot').disabled = state !== 'aim';
  }
  function settle() {
    discs = discs.filter((d) => !d.in); trail = [];
    const mine = kindOf(turn), foul = potted.includes('striker'), own = potted.filter((k) => k === mine).length, queen = potted.includes('queen'), given = potted.filter((k) => k === kindOf(1 - turn)).length;
    score[turn] += own; score[1 - turn] += given; if (queen) score[turn]++;
    let words = queen ? 'The queen! She counts as one.' : own ? `${who(turn)} potted ${own === 1 ? 'one' : own}.` : given ? 'That was the other side’s coin.' : '';
    if (foul) { words = 'The striker fell in, so one coin comes back.'; if (score[turn] > 0 && discs.filter((d) => d.kind === mine).length < GOAL) { score[turn]--; giveBack(mine); } }
    potted = [];
    const won = score[turn] >= GOAL ? turn : score[1 - turn] >= GOAL ? 1 - turn : -1;
    if (won >= 0) {
      state = 'over'; power = 0; show(); draw();
      say.textContent = `${two || won ? who(won) + ' won' : 'You won'}, ${Math.max(...score)} to ${Math.min(...score)}.`;
      if (!two && !won) { best.set('carrom', (best.get('carrom') ?? 0) + 1); showBest(); say.textContent += report('carrom', skill).words; }
      if (two || !won) sound.win(); else sound.bad();
      return;
    }
    const again = !foul && (own > 0 || queen);
    if (!again) turn = 1 - turn;
    ready(`${words} ${again ? `${who(turn)} ${two || turn ? 'goes' : 'go'} again.` : two ? `${who(turn)}’s turn.` : turn ? 'The computer is aiming.' : 'Your turn.'}`.trim());
  }
  function ready(words: string) {
    place(SIZE / 2 + Number(slide.value) * REACH); power = 0; angle = turn ? Math.PI / 2 : -Math.PI / 2; keys = false;
    state = turn && !two ? 'thinking' : 'aim';
    say.textContent = words;
    show(); draw();
    if (state === 'thinking') timer = window.setTimeout(think, 900);
  }
  function shoot() {
    if (power < 0.06) return;
    striker.vx = Math.cos(angle) * power * FAST; striker.vy = Math.sin(angle) * power * FAST;
    state = 'rolling'; power = 0; show(); sound.knock(0.6);
    last = performance.now(); frame = requestAnimationFrame(loop);
  }
  /** The computer looks for the straightest clear pot, then shakes a little, like anyone. */
  function think() {
    const R = STRIKER + COIN; let top = -1e9, plan = { x: SIZE / 2, a: Math.PI / 2, p: 0.6 };
    const clear = (ax: number, ay: number, bx: number, by: number, gap: number, skip: Disc) => discs.every((d) => { if (d === skip) return true; const l = Math.hypot(bx - ax, by - ay), t = Math.max(0, Math.min(1, ((d.x - ax) * (bx - ax) + (d.y - ay) * (by - ay)) / (l * l))); return Math.hypot(ax + (bx - ax) * t - d.x, ay + (by - ay) * t - d.y) > gap; });
    for (let i = -8; i <= 8; i++) {
      const x = SIZE / 2 + (i / 8) * REACH, y = LINE;
      if (discs.some((d) => Math.hypot(d.x - x, d.y - y) < R + 1)) continue;
      for (const d of discs) if (d.kind !== 'light') for (const [px, py] of pockets) {
        const l = Math.hypot(px - d.x, py - d.y), nx = (px - d.x) / l, ny = (py - d.y) / l, gx = d.x - nx * R, gy = d.y - ny * R, far = Math.hypot(gx - x, gy - y);
        if (gy < y + 6 || gx < STRIKER || gx > SIZE - STRIKER || gy > SIZE - STRIKER) continue;
        const cut = ((gx - x) * nx + (gy - y) * ny) / far;
        if (cut < 0.3 || !clear(x, y, gx, gy, R - 1, d) || !clear(d.x, d.y, px, py, COIN * 2 - 1, d)) continue;
        const value = cut * 900 - far * 0.35 - l * 0.9;
        if (value > top) { top = value; plan = { x, a: Math.atan2(gy - y, gx - x), p: Math.min(1, (Math.sqrt(2 * SLOW * (far + (l * 1.5) / (cut * cut * 1.9))) * 1.12) / FAST) }; }
      }
    }
    if (top === -1e9) { const t = discs.find((d) => d.kind === 'dark') ?? discs[0]; plan = { x: SIZE / 2 + (Math.random() - 0.5) * REACH, a: 0, p: 0.75 }; plan.a = Math.atan2(t.y - LINE, t.x - plan.x); }
    place(plan.x);
    angle = plan.a + (Math.random() + Math.random() - 1) * SHAKE[skill]; power = plan.p;
    draw();
    timer = window.setTimeout(shoot, 650);
  }
  function start() {
    cancelAnimationFrame(frame); clearTimeout(timer); frame = 0;
    const mode = $<HTMLInputElement>('[name=carrom-mode]:checked').value;
    two = mode === 'two'; if (!two) skill = Number(mode);
    trail = [];
    discs = rack(); score = [0, 0]; potted = []; turn = 0; slide.value = '0';
    ready(two ? 'Player 1 plays the light coins, player 2 the dark ones.' : 'You play the light coins.');
  }
  const showBest = () => { const b = best.get('carrom'); $('#carrom-best').textContent = b ? `You’ve beaten the computer ${b === 1 ? 'once' : `${b} times`}.` : ''; };

  slide.addEventListener('input', () => { if (state === 'aim') { place(SIZE / 2 + Number(slide.value) * REACH); draw(); } });
  canvas.addEventListener('pointerdown', (e) => { if (state !== 'aim') return; pull = at(canvas, e, ALL, ALL); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!pull || state !== 'aim') return;
    const p = at(canvas, e, ALL, ALL), dx = pull.x - p.x, dy = pull.y - p.y, l = Math.hypot(dx, dy);
    power = l < 18 ? 0 : Math.min(1, l / 270);
    if (power) angle = Math.atan2(dy, dx);
    draw();
  });
  canvas.addEventListener('pointerup', () => { if (pull && state === 'aim') { pull = null; shoot(); draw(); } });
  canvas.addEventListener('pointercancel', () => { pull = null; power = 0; draw(); });
  canvas.addEventListener('keydown', (e) => {
    if (state !== 'aim') return;
    const turnBy = { ArrowLeft: -0.03, ArrowRight: 0.03 }[e.key], push = { ArrowUp: 0.06, ArrowDown: -0.06 }[e.key];
    if (turnBy || push) { e.preventDefault(); if (!keys) { keys = true; power ||= 0.5; } if (turnBy) angle += turnBy * (turn ? -1 : 1); if (push) power = Math.max(0.08, Math.min(1, power + push)); draw(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); power ||= 0.5; shoot(); }
  });
  $('#carrom-shoot').addEventListener('click', () => { if (state === 'aim') { power ||= 0.6; shoot(); } });
  $('#carrom-new').addEventListener('click', start);
  for (const r of $$('[name=carrom-mode]')) r.addEventListener('change', start);
  showBest(); start();
  let away = false;
  return {
    stop() { away = true; pull = null; cancelAnimationFrame(frame); clearTimeout(timer); frame = 0; },
    resume() {
      if (!away) return;
      away = false;
      if (state === 'rolling') { last = performance.now(); frame = requestAnimationFrame(loop); }
      else if (state === 'thinking') { power = 0; timer = window.setTimeout(think, 900); }
      draw();
    },
  };
}
