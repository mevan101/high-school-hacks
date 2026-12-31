import { DESIGNS, hood, sample } from './rickart';
import { petalsFrom } from './fx';
import { onTick, crossing, near, topOf, track } from './scroll';
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];

/* Menu */
const menuBtn = $<HTMLButtonElement>('#menu-btn');
const setMenu = (open: boolean) => menuBtn.setAttribute('aria-expanded', String(open));
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
$('#menu').addEventListener('click', () => setMenu(false));
$('.nav').addEventListener('focusout', (e) => { if (e.relatedTarget && !$('.nav').contains(e.relatedTarget as Node)) setMenu(false); });
document.addEventListener('pointerdown', (e) => { if (!$('.nav').contains(e.target as Node)) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuBtn.focus();
  }
});

/* The menu marks the section you are in */
const spots = $$<HTMLAnchorElement>('#menu a[href^="#"]').map((a) => ({ a, el: $(a.getAttribute('href')!) }));
const here = new IntersectionObserver((seen) => {
  for (const { target, isIntersecting } of seen) {
    const a = spots.find((s) => s.el === target)!.a;
    if (isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });
for (const { el } of spots) here.observe(el);

/* Division switcher */
const tabs = $$<HTMLButtonElement>('[role=tab]');
function selectTab(tab: HTMLButtonElement) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(`#${t.dataset.division}`).hidden = !on;
  }
  const section = $('#divisions');
  if (section.dataset.active !== tab.dataset.division) section.dataset.switched = '';
  section.dataset.active = tab.dataset.division;
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

/* Map and district sticker */
interface District { name: string; bn: string; box: [number, number, number, number]; color: number }
const districts: District[] = JSON.parse($('#district-data').textContent!);
const shapes = $$<SVGPathElement>('#map-districts path');
const select = $<HTMLSelectElement>('#district');
const canvas = $<HTMLCanvasElement>('#sticker-canvas');
const paper = '#ffffff', yolk = getComputedStyle(document.documentElement).getPropertyValue('--yolk').trim();

const radios = $$<HTMLInputElement>('[name=colour]');
let ride: { paint(name: string, scheme: number): void; turn(): void } | undefined, last: { paint(name: string, scheme: number): void } | undefined;

function fitText(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, px: number, max: number) {
  ctx.font = font(px);
  const w = ctx.measureText(text).width;
  if (w > max) ctx.font = font(Math.floor((px * max) / w));
}

function drawSticker() {
  const i = Number(select.value);
  const d = districts[i];
  const look = DESIGNS[Math.max(0, radios.findIndex((r) => r.checked))];
  const ctx = canvas.getContext('2d')!;
  ctx.reset();
  ctx.textAlign = 'center';

  // white die-cut edge, then the painted panel
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.roundRect(10, 10, 1060, 1060, 120);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(50, 50, 980, 980, 84);
  ctx.clip();
  const cloth = document.createElement('canvas');
  cloth.width = cloth.height = 1080;
  hood(cloth.getContext('2d')!, 1080, look);
  ctx.drawImage(cloth, 0, 0);
  ctx.restore();
  // a plain painted panel in the middle keeps the names easy to read
  ctx.fillStyle = yolk;
  ctx.beginPath();
  ctx.roundRect(112, 112, 856, 856, 64);
  ctx.fill();
  ctx.fillStyle = look.band;
  ctx.beginPath();
  ctx.roundRect(124, 124, 832, 832, 54);
  ctx.fill();

  // district shape, scaled to fit
  const [x0, y0, x1, y1] = d.box;
  const k = Math.min(700 / (x1 - x0), 430 / (y1 - y0));
  const path = new Path2D(shapes[i].getAttribute('d')!);
  const place = (dx: number, dy: number) => {
    ctx.setTransform(k, 0, 0, k, 540 - (k * (x0 + x1)) / 2 + dx, 440 - (k * (y0 + y1)) / 2 + 40 + dy);
  };
  place(0, 20);
  ctx.fillStyle = 'rgb(18 40 43 / 0.45)';
  ctx.fill(path);
  place(0, 0);
  ctx.fillStyle = yolk;
  ctx.fill(path);
  ctx.resetTransform();

  ctx.fillStyle = paper;
  fitText(ctx, d.bn, (px) => `800 ${px}px "Anek Bangla Variable"`, 84, 740);
  ctx.fillText(d.bn, 540, 228);
  fitText(ctx, d.name, (px) => `800 ${px}px "Anek Latin Variable"`, 132, 750);
  ctx.fillText(d.name, 540, 840);
  ctx.font = '600 42px "Anek Latin Variable"';
  ctx.fillText('High School Hacks 2027', 540, 910);
  canvas.setAttribute('aria-label', `Sticker preview for ${d.name}`);
  for (const r of [ride, last]) r?.paint(d.bn, radios.findIndex((b) => b.checked));
}

function choose(i: number) {
  select.value = String(i);
  $('#map-ring').setAttribute('d', shapes[i].getAttribute('d')!); // drawn on top, so neighbours don't cover the outline
  shapes.forEach((s, n) => {
    s.classList.toggle('chosen', n === i);
    s.setAttribute('aria-pressed', String(n === i));
    s.tabIndex = n === i ? 0 : -1;
  });
  drawSticker();
}
shapes.forEach((s, i) => {
  s.addEventListener('click', () => choose(i));
  s.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      const next = shapes[(i + step + shapes.length) % shapes.length];
      next.focus();
      choose(Number(next.dataset.i));
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    choose(i);
  });
});
select.addEventListener('change', () => choose(Number(select.value)));
radios.forEach((r, i) => { sample(r.parentElement!.querySelector('canvas')!, DESIGNS[i]); r.addEventListener('change', drawSticker); });

Promise.all([
  document.fonts.load('800 160px "Anek Latin Variable"', 'Dhaka'),
  document.fonts.load('800 84px "Anek Bangla Variable"', 'ঢাকা'),
]).then(drawSticker, drawSticker);

$('#download').addEventListener('click', () => {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const name = districts[Number(select.value)].name;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `high-school-hacks-${name.toLowerCase().replace(/[^a-z]+/g, '-')}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    petalsFrom($('#sticker-canvas'), 36, 1.4);
    $('#sticker-status').textContent = `${name} sticker downloaded.`;
  });
});

/* Scroll: words light up, names slide */
const root = document.documentElement;
const journey = $('.journey'), stage = $('.stage'), festival = $('#festival');
const beats = $$('[data-at]').map((el) => ({ el, at: el.dataset.at!.split(' ').map(Number) }));
const words = $$('.promise-text span'), promise = $('.promise-text');
const slides = $$('[data-slide]');
// blue to yellow goes by way of cream; mixed directly they turn olive
const grounds = [[0, 165, 222, 242], [0.27, 165, 222, 242], [0.345, 255, 241, 205], [0.42, 255, 201, 51], [0.72, 255, 201, 51], [0.84, 255, 158, 130], [1, 255, 158, 130]];

const ride3d = track(journey);
let shown = -1;

function motion() {
  if (!root.classList.contains('motion')) return;
  // the same eased position the 3D board uses, so a caption never arrives before its picture
  const p = ride3d.p;
  if (p !== shown && near(journey)) {
    shown = p;
    for (const { el, at: [a, b] } of beats) {
      const first = a === 0, fade = 0.02;
      const seen = Math.min(first ? 1 : (p - a + fade) / fade, (b + fade - p) / fade);
      const o = Math.max(0, Math.min(1, seen));
      el.style.setProperty('--o', String(o));
      el.style.setProperty('--y', String(first || p > b ? -(1 - o) : 1 - o));
      // faded captions stay in the accessibility tree, so a screen reader can read the whole story; only links are taken out
      el.classList.toggle('gone', o < 0.01);
    }
    journey.style.setProperty('--open', String(Math.min(1, p / 0.11)));
    let i = 0;
    while (i < grounds.length - 2 && p > grounds[i + 1][0]) i++;
    const [a, b] = [grounds[i], grounds[i + 1]], k = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0])));
    const ground = `rgb(${[1, 2, 3].map((n) => Math.round(a[n] + (b[n] - a[n]) * k)).join(' ')})`;
    stage.style.backgroundColor = ground;
  }
  if (near(promise)) {
    const lit = ((innerHeight * 0.85 - topOf(promise)) / (promise.offsetHeight + innerHeight * 0.35)) * words.length;
    words.forEach((w, n) => w.style.setProperty('--lit', String(Math.max(0, Math.min(1, lit - n)))));
  }
  for (const el of slides) if (near(el)) el.style.transform = `translate3d(${-25 + Number(el.dataset.slide) * (crossing(el) - 0.5) * 34}%,0,0)`;
}

/* Animation on or off, remembered until the tab closes */
const calm = $('#calm'), still = matchMedia('(prefers-reduced-motion: reduce)');
calm.hidden = still.matches;
still.addEventListener('change', () => { calm.hidden = still.matches; });
if (!root.classList.contains('motion')) calm.textContent = 'Turn on animation';
calm.addEventListener('click', () => {
  if (root.classList.contains('motion')) return;
  try { sessionStorage.removeItem('calm'); sessionStorage.setItem('back', '1'); } catch { /* nothing was stored */ }
  location.reload();
}, { capture: true });
try {
  if (sessionStorage.getItem('back')) {
    sessionStorage.removeItem('back');
    history.scrollRestoration = 'manual';
    addEventListener('load', () => { calm.scrollIntoView({ block: 'center' }); calm.focus({ preventScroll: true }); history.scrollRestoration = 'auto'; });
  }
} catch { /* storage blocked */ }

/* 3D scenes load only when motion is welcome, and each one only as it comes close */
if (root.classList.contains('motion')) {
  onTick(motion);
  const tag = $('#map-tag');
  const label = (i: number | null, x = 0, y = 0) => {
    tag.hidden = i === null;
    if (i === null) return;
    const bn = document.createElement('span');
    bn.lang = 'bn';
    bn.textContent = districts[i].bn;
    tag.replaceChildren(districts[i].name, bn);
    tag.style.translate = `${x}px ${y}px`;
  };
  const on = () => root.classList.contains('motion'), waiting = new Set<IntersectionObserver>();
  const whenClose = (el: Element, rootMargin: string, load: () => void) => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      waiting.delete(io);
      load();
    }, { rootMargin });
    waiting.add(io);
    io.observe(el);
  };
  const plain = () => {
    root.classList.remove('motion');
    for (const io of waiting) io.disconnect();
    waiting.clear();
    for (const { el } of beats) el.removeAttribute('style');
    for (const w of words) w.removeAttribute('style');
    for (const el of [stage, journey, $('.rail'), ...slides]) el.removeAttribute('style');
    calm.textContent = 'Turn on animation';
  };
  for (const b of $$('[data-calm]')) b.addEventListener('click', () => {
    if (!root.classList.contains('motion')) return;
    try { sessionStorage.setItem('calm', '1'); } catch { /* storage blocked: off for this visit only */ }
    // the page gets much shorter, so hold on to the place: the button itself, or the start of the story
    const at = b === calm ? b.getBoundingClientRect().top : null;
    plain();
    if (at === null) { scrollTo(0, 0); $('#main').focus({ preventScroll: true }); }
    else scrollBy({ top: b.getBoundingClientRect().top - at, behavior: 'instant' });
  });
  still.addEventListener('change', () => { if (still.matches) plain(); });
  document.fonts.load('800 118px "Anek Bangla Variable"', 'ঢাকা').catch(() => {}).then(() => import('./three/journey')).then(({ startJourney }) => {
    if (on()) startJourney(journey, $<HTMLCanvasElement>('#journey'), shapes.map((s, i) => ({ ...districts[i], d: s.getAttribute('d')! })), label);
  }).catch(plain);
  whenClose(festival, '150% 0px', () => import('./three/fair').then(({ startFair }) => { if (on()) startFair(festival, $('.rail'), $<HTMLCanvasElement>('#fair')); }).catch(plain));
  whenClose($('#sticker'), '100% 0px', () => import('./three/ride').then(({ startRide }) => {
    if (!on()) return;
    ride = startRide($<HTMLCanvasElement>('#ride'), districts[Number(select.value)].bn, radios.findIndex((r) => r.checked));
    $('.ride').classList.add('ready');
  }).catch(() => {}));
  whenClose($('#crew'), '100% 0px', () => import('./three/crew').then(({ startCrew }) => { if (on()) startCrew($<HTMLCanvasElement>('#crew-toys')); }).catch(() => {}));
  whenClose($('#join'), '100% 0px', () => import('./three/last').then(({ startLast }) => {
    if (on()) last = startLast($<HTMLCanvasElement>('#last'), districts[Number(select.value)].bn, radios.findIndex((r) => r.checked));
  }).catch(() => {}));
  $('#turn').addEventListener('click', () => ride?.turn());
}
