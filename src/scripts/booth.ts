// The photo booth. Pictures are made on this device only: nothing here sends, uploads or stores one.
// Keep it that way. Most people who open this page are children.
import { shower } from './fx';
import { C } from './draw';
import { paint, lands, thumb } from './booth/props';
import { films, body } from './booth/cameras';
import { print as develop, frameThumb } from './booth/print';
import { scene, DESIGNS } from './rickart';
import { sound } from './sound';
import type { Look } from './three/portrait';
import type { Hair } from './three/kit';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const W = 960, H = 720, SHOTS = 3;
const districts: { name: string; bn: string }[] = JSON.parse($('#district-data').textContent!);
const view = $<HTMLCanvasElement>('#view'), pen = view.getContext('2d')!, video = document.createElement('video');
const count = $('#count'), status = $('#booth-status'), snap = $<HTMLButtonElement>('#snap'), strip = $<HTMLCanvasElement>('#strip');
video.muted = video.playsInline = true;

let mode: 'camera' | 'pegs' | null = null, stream: MediaStream | null = null, frame = 0, asked = 0;
// round counts every start and stop, so a countdown that was called off can't wake up inside the next one
let round = 0, shooting = false, pose = 0;
/** The camera picked with Switch camera, and whether it faces away from the visitor. */
let device = '', away = false, cameras: MediaDeviceInfo[] = [];
/** The printed strip's photos. They are replaced only once new ones are finished. */
let shots: HTMLCanvasElement[] = [];
/** The one photo being taken again, or -1 for all three. */
let redo = -1;

/* Dress-up: each one is drawn about 200 across, around its own middle */
type Prop = { kind: string; x: number; y: number; size: number; turn: number };
let worn: Prop[] = [], picked = -1;
const tools = $('#prop-tools');
const choose = (i: number) => { picked = i; tools.hidden = i < 0; view.style.touchAction = worn.length ? 'none' : 'pan-y'; };
for (const b of $$<HTMLButtonElement>('[data-prop]')) b.addEventListener('click', () => {
  if (worn.length >= 12) { status.textContent = 'That’s twelve. Remove one first.'; return; }
  const kind = b.dataset.prop!, [y, size] = lands[kind] ?? [0.42, 1];
  worn.push({ kind, x: W / 2 + [0, 90, -90, 180, -180][worn.length % 5], y: H * y, size, turn: 0 });
  choose(worn.length - 1);
  status.textContent = `${b.getAttribute('aria-label')} added. Drag it into place. Two fingers turn it and change its size.`;
  view.focus({ preventScroll: true });
});
const resize = (by: number) => { const p = worn[picked]; if (p) p.size = Math.max(0.4, Math.min(3.2, p.size * by)); };
$('#bigger').addEventListener('click', () => resize(1.18));
$('#smaller').addEventListener('click', () => resize(1 / 1.18));
const turn = (by: number) => { const p = worn[picked]; if (p) p.turn += by; };
$('#left').addEventListener('click', () => turn(-0.2));
$('#right').addEventListener('click', () => turn(0.2));
$('#remove').addEventListener('click', () => { worn.splice(picked, 1); choose(worn.length - 1); if (!worn.length) view.focus({ preventScroll: true }); });
const spot = (e: PointerEvent) => { const r = view.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
const fingers = new Map<number, { x: number; y: number }>();
let held: { dx: number; dy: number } | null = null, pinch: { far: number; angle: number; size: number; turn: number } | null = null;
const span = () => { const [a, b] = [...fingers.values()]; return { far: Math.hypot(b.x - a.x, b.y - a.y) || 1, angle: Math.atan2(b.y - a.y, b.x - a.x) }; };
view.addEventListener('pointerdown', (e) => {
  const p = spot(e);
  fingers.set(e.pointerId, p);
  if (fingers.size === 2 && worn[picked]) { pinch = { ...span(), size: worn[picked].size, turn: worn[picked].turn }; held = null; view.setPointerCapture(e.pointerId); return; }
  const i = worn.findLastIndex((w) => Math.hypot(w.x - p.x, w.y - p.y) < 105 * w.size);
  choose(i);
  if (i < 0) return;
  held = { dx: worn[i].x - p.x, dy: worn[i].y - p.y };
  view.setPointerCapture(e.pointerId);
});
const move = (x: number, y: number) => { worn[picked].x = Math.max(0, Math.min(W, x)); worn[picked].y = Math.max(0, Math.min(H, y)); };
view.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  const p = spot(e), w = worn[picked];
  fingers.set(e.pointerId, p);
  if (!w) return;
  if (pinch && fingers.size === 2) { const s = span(); w.size = Math.max(0.4, Math.min(3.2, (pinch.size * s.far) / pinch.far)); w.turn = pinch.turn + s.angle - pinch.angle; } else if (held) move(p.x + held.dx, p.y + held.dy);
});
for (const end of ['pointerup', 'pointercancel'] as const) view.addEventListener(end, (e) => {
  fingers.delete(e.pointerId);
  const [left] = fingers.values(), p = worn[picked];
  held = pinch && left && p ? { dx: p.x - left.x, dy: p.y - left.y } : null; // the finger still down keeps dragging
  pinch = null;
});
view.addEventListener('keydown', (e) => {
  const p = worn[picked], by = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
  if (!p) return;
  if (by) { e.preventDefault(); move(p.x + by[0], p.y + by[1]); }
  else if (e.key === '+' || e.key === '=') resize(1.18);
  else if (e.key === '-') resize(1 / 1.18);
  else if (e.key === '[') turn(-0.1);
  else if (e.key === ']') turn(0.1);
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
$('#step-booth').addEventListener('change', (e) => {
  const { name, value } = e.target as HTMLInputElement, l = team[who], n = Number(value);
  if (name === 'clothes') l.clothes = CLOTHES[n];
  if (name === 'hair') l.hair = HAIRS[n];
  if (name === 'skin') l.skin = n;
  portrait?.dress(team);
});
$('#add-person').addEventListener('click', () => { team.push({ clothes: CLOTHES[(team.length * 2 + 1) % 6], hair: HAIRS[(team.length + 1) % 5], skin: team.length % 4 }); who = team.length - 1; showTeam(); });
$('#drop-person').addEventListener('click', () => { team.splice(who, 1); who = Math.min(who, team.length - 1); showTeam(); });

/* The live picture */
let film = 'plain', wall = 'stripes', painted = '';
const curtain = document.createElement('canvas');
curtain.width = W; curtain.height = H;
/** The backdrop behind peg people: stripes, or one of the rickshaw paintings. */
function hang() {
  if (painted === wall) return;
  painted = wall;
  const c = curtain.getContext('2d')!, d = DESIGNS.find((x) => x.scene === wall);
  if (!d) for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffe3a1' : '#ffd15c'; c.fillRect(i * 80, 0, 80, H); }
  else { const k = (H * 0.72) / 336; c.save(); c.translate(W / 2 - 384 * k, 0); c.scale(k, k); scene(c, d); c.restore(); }
  c.fillStyle = d ? d.band : '#ff9e82'; c.fillRect(0, H * 0.67, W, H * 0.33);
}
/** The live picture is a mirror. The photo is not, so writing on a shirt or a sign reads the right way round. */
function draw(now: number, k = 0) {
  const mirror = mode === 'camera' && !away, swap = mirror && k > 0;
  let up = 0;
  if (mode === 'camera') {
    if (video.videoWidth) {
      const s = Math.max(W / video.videoWidth, H / video.videoHeight), w = video.videoWidth * s, h = video.videoHeight * s;
      pen.save();
      if (mirror && !swap) { pen.translate(W, 0); pen.scale(-1, 1); }
      pen.drawImage(video, (W - w) / 2, (H - h) / 2, w, h);
      pen.restore();
    } else { pen.fillStyle = C.ink; pen.fillRect(0, 0, W, H); }
  } else if (portrait) { hang(); pen.drawImage(curtain, 0, 0); up = portrait.draw(now / 1000, pose, k); pen.drawImage(portrait.canvas, 0, 0, W, H); }
  worn.forEach((p) => {
    pen.save(); pen.translate(swap ? W - p.x : p.x, p.y - up); pen.rotate(swap ? -p.turn : p.turn); pen.scale(p.size, p.size);
    paint[p.kind](pen);
    pen.restore();
  });
  pen.save(); films[film](pen, now / 1000); pen.restore();
  const p = worn[picked];
  if (p && !shooting) {
    pen.save(); pen.translate(p.x, p.y - up); pen.scale(p.size, p.size); pen.strokeStyle = C.white; pen.lineWidth = 5 / p.size; pen.setLineDash([14 / p.size, 10 / p.size]); pen.beginPath(); pen.arc(0, 0, 118, 0, 7); pen.stroke();
    pen.restore();
  }
}
let drawn = 0;
// 30 pictures a second is as fast as most webcams; a prop under a finger follows at full speed
const loop = (now: number) => { if (held || pinch || now - drawn > 30) { drawn = now; draw(now); } frame = requestAnimationFrame(loop); };

/* Cameras, backdrops and the prop box */
const pickCamera = (id: string) => { film = id; body($<HTMLCanvasElement>('#body'), id); };
for (const r of $$<HTMLInputElement>('[name=camera]')) r.addEventListener('change', () => { pickCamera(r.value); sound.knock(); });
for (const r of $$<HTMLInputElement>('[name=backdrop]')) r.addEventListener('change', () => { wall = r.value; });
/** Pictures for the pickers, painted once the lettering has loaded. */
function dress() {
  for (const b of $$<HTMLButtonElement>('[data-prop]')) thumb(b.querySelector('canvas')!, b.dataset.prop!);
  for (const r of $$<HTMLInputElement>('[name=camera]')) { const big = document.createElement('canvas'), t = r.parentElement!.querySelector('canvas')!; body(big, r.value); t.getContext('2d')!.drawImage(big, 0, 0, t.width, t.height); }
  for (const r of $$<HTMLInputElement>('[name=backdrop]')) { wall = r.value; hang(); r.parentElement!.querySelector('canvas')!.getContext('2d')!.drawImage(curtain, 0, 0, 160, 120); }
  wall = value('backdrop');
  for (const r of $$<HTMLInputElement>('[name=frame]')) frameThumb(r.parentElement!.querySelector('canvas')!, r.value);
  pickCamera(value('camera'));
}
function tab(id: string) { for (const p of $$('[data-panel]')) p.hidden = p.dataset.panel !== id; $<HTMLInputElement>(`[name=tab][value=${id}]`).checked = true; }
for (const r of $$<HTMLInputElement>('[name=tab]')) r.addEventListener('change', () => tab(r.value));

/* Moving between the three steps */
const show = (id: 'start' | 'booth' | 'result') => { for (const s of ['start', 'booth', 'result']) $(`#step-${s}`).hidden = s !== id; };
function close() {
  asked++; // an answer to an earlier camera prompt no longer counts
  cancelAnimationFrame(frame);
  stream?.getTracks().forEach((t) => t.stop()); // the camera light goes off
  stream = null;
  video.srcObject = null;
  halt();
}
/** Calls off a countdown. */
function halt() { round++; shooting = false; count.textContent = ''; view.classList.remove('flash'); snap.textContent = redo < 0 ? 'Take three photos' : `Take photo ${redo + 1} again`; }
const printed = () => shots.length === SHOTS;
/** Out of the booth: back to the strip if there is one to save, or else to the start. */
function leave(message = '') {
  close();
  if (!printed()) mode = null;
  show(printed() ? 'result' : 'start');
  $(printed() ? '#save-status' : '#start-status').textContent = message;
}
function enter(m: 'camera' | 'pegs') {
  mode = m;
  halt();
  pose = Math.max(0, redo);
  for (const e of $$('.pegs-only')) e.hidden = m !== 'pegs';
  $('#turn-round').hidden = true; // shown again once a camera is on and there is a second one
  tab('camera');
  show('booth');
  status.textContent = '';
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(loop);
  snap.focus({ preventScroll: true });
  $('#booth-top').scrollIntoView({ block: 'start' });
}
async function openCamera() {
  const say = $(printed() ? '#save-status' : '#start-status');
  if (!navigator.mediaDevices?.getUserMedia) { say.textContent = 'This browser can’t use a camera here. You can still make peg people.'; return; }
  close();
  const mine = asked;
  say.textContent = 'Your browser is asking if the camera may turn on.';
  try {
    const s = await navigator.mediaDevices.getUserMedia({ video: { ...(device ? { deviceId: { exact: device } } : { facingMode: 'user' }), width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    if (mine !== asked || document.hidden) {
      s.getTracks().forEach((t) => t.stop());
      if (mine === asked) leave('The camera stayed off because you left the page.');
      return;
    }
    stream = s;
    const [track] = s.getVideoTracks();
    away = track.getSettings().facingMode === 'environment' || /\b(back|rear)\b/i.test(track.label);
    for (const t of s.getTracks()) t.addEventListener('ended', () => { if (stream === s) { leave('The camera stopped. Check that it’s plugged in and allowed, then try again.'); $(printed() ? '#again' : '#use-camera').focus(); } });
    video.srcObject = s;
    await video.play();
    if (mine !== asked) return;
    say.textContent = '';
    enter('camera');
    // some phones only say how many cameras they have once one is on
    const list = await navigator.mediaDevices.enumerateDevices?.().catch(() => []) ?? [];
    if (mine !== asked) return;
    cameras = list.filter((d) => d.kind === 'videoinput');
    $('#turn-round').hidden = cameras.length < 2;
  } catch (e) {
    if (mine !== asked) return;
    device = ''; // a camera that has gone isn't asked for again
    const name = (e as DOMException).name;
    leave(name === 'NotAllowedError' ? 'The camera stayed off. That’s fine: you can make peg people instead.' : name === 'NotFoundError' ? 'We couldn’t find a camera. You can make peg people instead.' : 'The camera didn’t start. Another app may be using it.');
  }
}
async function openPegs() {
  const say = $(printed() ? '#save-status' : '#start-status');
  close();
  const mine = asked;
  try {
    if (!portrait) { say.textContent = 'Getting the paint out.'; portrait = (await import('./three/portrait')).startPortrait(); }
    if (mine !== asked) return;
    say.textContent = '';
    showTeam();
    enter('pegs');
  } catch { if (mine === asked) say.textContent = 'Peg people need 3D graphics, and this browser has them turned off.'; }
}
$('#use-camera').addEventListener('click', openCamera);
$('#use-pegs').addEventListener('click', openPegs);
$('#leave').addEventListener('click', () => { leave(); $(printed() ? '#result-title' : '#use-camera').focus(); });
const retake = (n: number) => { redo = n; if (mode === 'camera') openCamera(); else openPegs(); };
$('#again').addEventListener('click', () => retake(-1));
for (const b of $$<HTMLButtonElement>('[data-redo]')) b.addEventListener('click', () => retake(Number(b.dataset.redo)));
// by name, not by direction: most webcams on a computer don't say which way they face
$('#turn-round').addEventListener('click', () => {
  const on = stream?.getVideoTracks()[0]?.getSettings().deviceId;
  device = cameras[(cameras.findIndex((c) => c.deviceId === on) + 1) % cameras.length].deviceId;
  openCamera();
});
$('#start-over').addEventListener('click', () => { shots = []; redo = -1; strip.width = strip.width; leave('That strip is gone.'); $('#use-camera').focus(); });
// a camera never stays on behind another tab
document.addEventListener('visibilitychange', () => { if (document.hidden && stream) leave('The camera turned off when you left the page.'); });
addEventListener('pagehide', close);

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
snap.addEventListener('click', async () => {
  if (shooting) {
    halt();
    status.textContent = 'Stopped. Start again when you’re ready.';
    pose = Math.max(0, redo);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(loop);
    return;
  }
  const mine = ++round, taken = [...shots], list = redo < 0 ? [0, 1, 2] : [redo], first = Number(value('timer'));
  shooting = true;
  snap.textContent = 'Stop';
  choose(-1);
  for (const n of list) {
    pose = n;
    status.textContent = list.length > 1 ? `Photo ${n + 1} of ${SHOTS}` : `Photo ${n + 1} again`;
    for (let s = n === list[0] ? first : Math.min(first, 5); s > 0; s--) {
      count.textContent = String(s);
      sound.tick();
      await wait(1000);
      if (round !== mine) return;
    }
    count.textContent = '';
    cancelAnimationFrame(frame);
    draw(performance.now(), 1);
    const shot = document.createElement('canvas');
    shot.width = W; shot.height = H;
    shot.getContext('2d')!.drawImage(view, 0, 0);
    taken[n] = shot;
    sound.knock();
    view.classList.add('flash');
    await wait(700);
    if (round !== mine) return;
    view.classList.remove('flash');
    frame = requestAnimationFrame(loop);
  }
  shots = taken;
  redo = -1;
  close();
  print();
  $('#save-status').textContent = '';
  show('result');
  $('#result-title').focus({ preventScroll: true });
  shower();
  $('#booth-top').scrollIntoView({ block: 'start' });
});

/* The print */
const value = (name: string) => $<HTMLInputElement>(`[name=${name}]:checked`).value;
function print() {
  if (shots.length < SHOTS) return;
  const d = districts[Number($<HTMLSelectElement>('#booth-district').value)], layout = value('layout');
  develop(strip, shots, layout, value('frame'), d.bn, d.name);
  strip.dataset.layout = layout;
  strip.setAttribute('aria-label', `Your three photos in a painted frame, with the name ${d.name}`);
}
$('#step-result').addEventListener('change', print);
Promise.all([document.fonts.load('800 104px "Anek Bangla Variable"', 'ঢাকা৬৪'), document.fonts.load('800 74px "Anek Latin Variable"', 'High')]).then(() => { print(); dress(); }, dress);
$('#save').addEventListener('click', () => strip.toBlob((blob) => {
  if (!blob) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'high-school-hacks-photo-booth.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $('#save-status').textContent = 'Saved to this device.';
}));
