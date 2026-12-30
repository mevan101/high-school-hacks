// The photo booth. Pictures are made on this device only: nothing here sends, uploads or stores one.
// Keep it that way. Most people who open this page are children.
import { C, flower } from './draw';
import type { Look } from './three/portrait';
import type { Hair } from './three/kit';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const W = 960, H = 720, SHOTS = 3;
const districts: { name: string; bn: string }[] = JSON.parse($('#district-data').textContent!);
const view = $<HTMLCanvasElement>('#view'), pen = view.getContext('2d')!, video = document.createElement('video');
const count = $('#count'), status = $('#booth-status'), snap = $<HTMLButtonElement>('#snap'), strip = $<HTMLCanvasElement>('#strip');
video.muted = video.playsInline = true;

let mode: 'camera' | 'pegs' | null = null, stream: MediaStream | null = null, frame = 0, shooting = 0;
let shots: HTMLCanvasElement[] = [];

/* Dress-up: each one is drawn about 200 across, around its own middle */
type Prop = { kind: string; x: number; y: number; size: number };
const round = (c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const paint: Record<string, (c: CanvasRenderingContext2D) => void> = {
  glasses(c) {
    c.fillStyle = C.ink; c.fillRect(-100, -24, 200, 14);
    for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 52 - 44, -28, 88, 62, 26); c.fillStyle = C.pink; c.fill(); c.beginPath(); c.roundRect(s * 52 - 33, -18, 66, 42, 18); c.fillStyle = C.ink; c.fill(); }
  },
  crown(c) {
    c.fillStyle = C.yolk; c.beginPath(); c.moveTo(-95, 45);
    for (const [x, y] of [[-105, -50], [-55, -5], [0, -72], [55, -5], [105, -50], [95, 45]]) c.lineTo(x, y);
    c.fill(); c.fillStyle = C.red; c.fillRect(-95, 26, 190, 26);
    for (const [x, y] of [[-105, -52], [0, -74], [105, -52]]) round(c, x, y, 13, C.pink);
    for (const x of [-60, 0, 60]) round(c, x, 39, 7, C.white);
  },
  garland(c) { for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI; round(c, Math.cos(a) * 100, Math.sin(a) * 105 - 40, 15, i % 4 === 2 ? C.yolk : C.orange); round(c, Math.cos(a) * 100, Math.sin(a) * 105 - 40, 6, C.red); } },
  flower(c) { round(c, 0, 0, 92, C.white); flower(c, 0, 0, 82); },
  badge(c) { round(c, 0, 0, 92, C.white); round(c, 0, 0, 80, C.red); c.fillStyle = C.yolk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 96px "Anek Bangla Variable", sans-serif'; c.fillText('৬৪', 0, 10); },
};
let worn: Prop[] = [], picked = -1;
const tools = $('#prop-tools');
const choose = (i: number) => { picked = i; tools.hidden = i < 0; view.style.touchAction = worn.length ? 'none' : 'pan-y'; };
for (const b of $$<HTMLButtonElement>('[data-prop]')) b.addEventListener('click', () => {
  if (worn.length >= 12) { status.textContent = 'That’s twelve. Remove one first.'; return; }
  worn.push({ kind: b.dataset.prop!, x: W / 2 + (worn.length % 5 - 2) * 40, y: b.dataset.prop === 'crown' ? H * 0.2 : b.dataset.prop === 'garland' ? H * 0.7 : H * 0.42, size: 1 });
  choose(worn.length - 1);
  status.textContent = `${b.textContent} added. Drag it into place, or use the arrow keys.`;
  view.focus({ preventScroll: true });
});
const resize = (by: number) => { const p = worn[picked]; if (p) p.size = Math.max(0.4, Math.min(3.2, p.size * by)); };
$('#bigger').addEventListener('click', () => resize(1.18));
$('#smaller').addEventListener('click', () => resize(1 / 1.18));
$('#remove').addEventListener('click', () => { worn.splice(picked, 1); choose(worn.length - 1); });
const spot = (e: PointerEvent) => { const r = view.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
let held: { dx: number; dy: number } | null = null;
view.addEventListener('pointerdown', (e) => {
  const { x, y } = spot(e), i = worn.findLastIndex((p) => Math.hypot(p.x - x, p.y - y) < 105 * p.size);
  choose(i);
  if (i < 0) return;
  held = { dx: worn[i].x - x, dy: worn[i].y - y };
  view.setPointerCapture(e.pointerId);
});
const move = (x: number, y: number) => { worn[picked].x = Math.max(0, Math.min(W, x)); worn[picked].y = Math.max(0, Math.min(H, y)); };
view.addEventListener('pointermove', (e) => { if (held && worn[picked]) { const { x, y } = spot(e); move(x + held.dx, y + held.dy); } });
for (const end of ['pointerup', 'pointercancel'] as const) view.addEventListener(end, () => { held = null; });
view.addEventListener('keydown', (e) => {
  const p = worn[picked], by = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
  if (!p) return;
  if (by) { e.preventDefault(); move(p.x + by[0], p.y + by[1]); }
  else if (e.key === '+' || e.key === '=') resize(1.18);
  else if (e.key === '-') resize(1 / 1.18);
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); $('#remove').click(); }
});

/* Peg people */
const CLOTHES = [C.pink, C.yolk, C.teal, C.red, C.green, C.white], HAIRS: Hair[] = ['short', 'bob', 'bun', 'scarf', 'cap'];
let portrait: ReturnType<typeof import('./three/portrait')['startPortrait']> | undefined;
let team: Look[] = [{ clothes: C.pink, hair: 'scarf', skin: 1 }, { clothes: C.teal, hair: 'short', skin: 2 }], who = 0;
function showTeam() {
  portrait?.dress(team);
  $('#people').replaceChildren(...team.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = `Person ${i + 1}`;
    b.setAttribute('aria-pressed', String(i === who));
    b.addEventListener('click', () => { who = i; showTeam(); ($('#people').children[i] as HTMLElement).focus(); });
    return b;
  }));
  const l = team[who];
  $<HTMLInputElement>(`[name=clothes][value="${CLOTHES.indexOf(l.clothes)}"]`).checked = true;
  $<HTMLInputElement>(`[name=hair][value="${HAIRS.indexOf(l.hair)}"]`).checked = true;
  $<HTMLInputElement>(`[name=skin][value="${l.skin}"]`).checked = true;
  $<HTMLButtonElement>('#add-person').disabled = team.length > 3;
  $<HTMLButtonElement>('#drop-person').disabled = team.length < 2;
}
$('#looks').addEventListener('change', (e) => {
  const { name, value } = e.target as HTMLInputElement, l = team[who], n = Number(value);
  if (name === 'clothes') l.clothes = CLOTHES[n];
  if (name === 'hair') l.hair = HAIRS[n];
  if (name === 'skin') l.skin = n;
  portrait?.dress(team);
});
$('#add-person').addEventListener('click', () => { team.push({ clothes: CLOTHES[(team.length * 2 + 1) % 6], hair: HAIRS[(team.length + 1) % 5], skin: team.length % 4 }); who = team.length - 1; showTeam(); });
$('#drop-person').addEventListener('click', () => { team.splice(who, 1); who = Math.min(who, team.length - 1); showTeam(); });

/* The live picture */
function curtain() {
  for (let i = 0; i < 12; i++) { pen.fillStyle = i % 2 ? '#ffe3a1' : '#ffd15c'; pen.fillRect(i * 80, 0, 80, H); }
  pen.fillStyle = '#ff9e82'; pen.fillRect(0, H * 0.67, W, H * 0.33);
}
function draw(now: number, pose = shots.length % SHOTS, k = 0) {
  let up = 0;
  if (mode === 'camera') {
    if (video.videoWidth) {
      const s = Math.max(W / video.videoWidth, H / video.videoHeight), w = video.videoWidth * s, h = video.videoHeight * s;
      pen.save(); pen.translate(W, 0); pen.scale(-1, 1); // like a mirror
      pen.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);
      pen.restore();
    } else { pen.fillStyle = C.ink; pen.fillRect(0, 0, W, H); }
  } else if (portrait) { curtain(); up = portrait.draw(now / 1000, pose, k); pen.drawImage(portrait.canvas, 0, 0, W, H); }
  worn.forEach((p, i) => {
    pen.save(); pen.translate(p.x, p.y - up); pen.scale(p.size, p.size);
    paint[p.kind](pen);
    if (i === picked && !shooting) { pen.strokeStyle = C.white; pen.lineWidth = 5 / p.size; pen.setLineDash([14 / p.size, 10 / p.size]); pen.beginPath(); pen.arc(0, 0, 118, 0, 7); pen.stroke(); }
    pen.restore();
  });
}
const loop = (now: number) => { draw(now); frame = requestAnimationFrame(loop); };

/* Moving between the three steps */
const show = (id: 'start' | 'booth' | 'result') => { for (const s of ['start', 'booth', 'result']) $(`#step-${s}`).hidden = s !== id; };
function close() {
  cancelAnimationFrame(frame);
  stream?.getTracks().forEach((t) => t.stop()); // the camera light goes off
  stream = null;
  video.srcObject = null;
  shooting++;
  count.textContent = '';
}
function leave(message = '') { close(); shooting = 0; mode = null; show('start'); $('#start-status').textContent = message; }
function enter(m: 'camera' | 'pegs') {
  mode = m;
  shots = [];
  shooting = 0;
  snap.disabled = false;
  $('#looks').hidden = m !== 'pegs';
  show('booth');
  status.textContent = '';
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(loop);
  snap.focus({ preventScroll: true });
  $('#booth-top').scrollIntoView({ block: 'start' });
}
async function openCamera() {
  const say = $('#start-status');
  if (!navigator.mediaDevices?.getUserMedia) { say.textContent = 'This browser can’t use a camera here. You can still make peg people.'; return; }
  say.textContent = 'Your browser is asking if the camera may turn on.';
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    if (document.hidden) { s.getTracks().forEach((t) => t.stop()); return; }
    stream = s;
    video.srcObject = s;
    await video.play();
    say.textContent = '';
    enter('camera');
  } catch (e) {
    close();
    shooting = 0;
    const name = (e as DOMException).name;
    say.textContent = name === 'NotAllowedError' ? 'The camera stayed off. That’s fine: you can make peg people instead.' : name === 'NotFoundError' ? 'We couldn’t find a camera. You can make peg people instead.' : 'The camera didn’t start. Another app may be using it.';
  }
}
async function openPegs() {
  const say = $('#start-status');
  try {
    if (!portrait) { say.textContent = 'Getting the paint out.'; portrait = (await import('./three/portrait')).startPortrait(); }
    say.textContent = '';
    showTeam();
    enter('pegs');
  } catch { say.textContent = 'Peg people need 3D graphics, and this browser has them turned off.'; }
}
$('#use-camera').addEventListener('click', openCamera);
$('#use-pegs').addEventListener('click', openPegs);
$('#leave').addEventListener('click', () => { leave(); $('#use-camera').focus(); });
$('#again').addEventListener('click', () => { if (mode === 'camera') openCamera(); else openPegs(); });
$('#start-over').addEventListener('click', () => { shots = []; strip.width = strip.width; leave('That strip is gone.'); $('#use-camera').focus(); });
// a camera never stays on behind another tab
document.addEventListener('visibilitychange', () => { if (document.hidden && stream) leave('The camera turned off when you left the page.'); });
addEventListener('pagehide', close);

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
snap.addEventListener('click', async () => {
  const mine = ++shooting;
  snap.disabled = true;
  choose(-1);
  shots = [];
  for (let n = 0; n < SHOTS; n++) {
    for (let s = n ? 2 : 3; s > 0; s--) {
      count.textContent = String(s);
      status.textContent = `Photo ${n + 1} of ${SHOTS}`;
      await wait(800);
      if (shooting !== mine) return;
    }
    count.textContent = '';
    cancelAnimationFrame(frame);
    draw(performance.now(), n, 1);
    const shot = document.createElement('canvas');
    shot.width = W; shot.height = H;
    shot.getContext('2d')!.drawImage(view, 0, 0);
    shots.push(shot);
    view.classList.add('flash');
    await wait(700);
    view.classList.remove('flash');
    if (shooting !== mine) return;
    frame = requestAnimationFrame(loop);
  }
  close();
  shooting = 0;
  print();
  show('result');
  $('#result-title').focus({ preventScroll: true });
  $('#booth-top').scrollIntoView({ block: 'start' });
});

/* The strip */
function print() {
  if (shots.length < SHOTS) return;
  const c = strip.getContext('2d')!, d = districts[Number($<HTMLSelectElement>('#booth-district').value)], color = $<HTMLInputElement>('[name=frame]:checked').value;
  const w = 720, m = 48, pw = w - m * 2, ph = pw * 0.75, top = 150;
  strip.width = w;
  strip.height = top + SHOTS * (ph + 28) + 236;
  c.fillStyle = color; c.fillRect(0, 0, w, strip.height);
  c.fillStyle = C.yolk;
  for (let y = 21; y < strip.height; y += 34) for (const x of [21, w - 21]) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = C.white; c.font = '800 74px "Anek Latin Variable", sans-serif'; c.fillText('High School Hacks', w / 2, 106);
  shots.forEach((s, i) => {
    const y = top + i * (ph + 28);
    c.fillStyle = C.white; c.fillRect(m - 10, y - 10, pw + 20, ph + 20);
    c.drawImage(s, m, y, pw, ph);
  });
  const y = strip.height - 236;
  for (const x of [108, w - 108]) { c.fillStyle = C.white; c.beginPath(); c.arc(x, y + 102, 66, 0, 7); c.fill(); flower(c, x, y + 102, 58); }
  c.fillStyle = C.white;
  let px = 104;
  do c.font = `800 ${px}px "Anek Bangla Variable", sans-serif`; while (c.measureText(d.bn).width > 340 && (px -= 6) > 40);
  c.fillText(d.bn, w / 2, y + 122);
  c.fillStyle = C.yolk; c.font = '700 40px "Anek Latin Variable", sans-serif'; c.fillText(`${d.name}, 2027`, w / 2, y + 180);
  strip.setAttribute('aria-label', `Your photo strip: three photos in a painted frame, with the name ${d.name}`);
}
$('#booth-district').addEventListener('change', print);
for (const r of $$('[name=frame]')) r.addEventListener('change', print);
Promise.all([document.fonts.load('800 104px "Anek Bangla Variable"', 'ঢাকা৬৪'), document.fonts.load('800 74px "Anek Latin Variable"', 'High')]).then(print, () => {});
$('#save').addEventListener('click', () => strip.toBlob((blob) => {
  if (!blob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'high-school-hacks-photo-booth.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('#save-status').textContent = 'Saved to this device.';
}));
