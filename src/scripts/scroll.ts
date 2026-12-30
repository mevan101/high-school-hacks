// One frame loop for everything tied to scroll. Native scrolling is never touched; only the drawing eases toward it.
// Positions are measured on resize, not on scroll, so a frame never forces the browser to lay the page out again.

/** true: keep drawing at full rate. 'idle': only slow background life is left, so half rate is enough. */
type Tick = (dt: number, now: number) => boolean | 'idle' | void;
interface Place { top: number; height: number }
export interface Track { el: HTMLElement; place: Place; goal: number; p: number; moving: boolean }

const ticks = new Set<Tick>(), tracks: Track[] = [];
let places = new WeakMap<Element, Place>();
const REST = 25000; // background life stops when nobody has touched the page for a while
let touched = performance.now();
let frame = 0, timer = 0, last = 0, y = scrollY, tall = innerHeight;

const place = (el: Element) => {
  let at = places.get(el);
  if (!at) {
    const r = el.getBoundingClientRect();
    places.set(el, (at = { top: r.top + scrollY, height: r.height }));
  }
  return at;
};

const root = document.documentElement;
function loop(now: number) {
  if (!root.classList.contains('motion')) { frame = 0; return; }
  const dt = Math.min(0.25, Math.max(0.001, (now - last) / 1000)); // real time, so a slow phone sees bigger steps, not slow motion;
  last = now;
  frame = 0;
  y = scrollY;
  let state: 0 | 1 | 2 = 0;
  for (const t of tracks) {
    t.place = place(t.el);
    // the pinned stage is 100svh, which stays put when a phone's address bar slides away; innerHeight does not
    const length = t.place.height - (t.el.firstElementChild as HTMLElement).offsetHeight;
    t.goal = Math.max(0, Math.min(1, (y - t.place.top) / Math.max(1, length)));
    const was = t.p;
    // a jump (link, reload, skip button) lands at once; ordinary scrolling eases
    t.p = !near(t.el) || Math.abs(t.goal - t.p) > 0.3 || Math.abs(t.goal - t.p) < 0.0001 ? t.goal : t.p + (t.goal - t.p) * (1 - Math.exp(-dt * 11));
    t.moving = t.p !== was;
    if (t.p !== t.goal) state = 2;
  }
  for (const t of ticks) {
    const r = t(dt, now);
    if (r) state = Math.max(state, r === 'idle' ? 1 : 2) as 1 | 2;
  }
  if (state === 2) frame = requestAnimationFrame(loop);
  else if (state === 1 && now - touched < REST) timer = window.setTimeout(() => { timer = 0; frame ||= requestAnimationFrame(loop); }, 22);
}
export function wake() {
  touched = performance.now();
  if (frame || document.hidden) return;
  if (timer) { clearTimeout(timer); timer = 0; }
  else last = performance.now() - 16;
  frame = requestAnimationFrame(loop);
}
export function onTick(t: Tick) {
  ticks.add(t);
  wake();
}
function remeasure() {
  places = new WeakMap();
  tall = innerHeight;
  wake();
}
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', remeasure);
new ResizeObserver(remeasure).observe(document.body);
document.addEventListener('visibilitychange', wake);

/** A tall section with a pinned first child. p runs 0 to 1 and is shared, so words and 3D always agree. */
export function track(el: HTMLElement) {
  let t = tracks.find((x) => x.el === el);
  if (!t) tracks.push((t = { el, place: place(el), goal: 0, p: 0, moving: false }));
  return t;
}
/** How far an element has crossed the screen: 0 entering from below, 1 gone at the top. */
export function crossing(el: Element) {
  const r = place(el);
  return Math.max(0, Math.min(1, (tall - r.top + y) / (tall + r.height)));
}
export function near(el: Element) {
  const r = place(el);
  return r.top + r.height - y > -100 && r.top - y < tall + 100;
}
export const topOf = (el: Element) => place(el).top - y;
