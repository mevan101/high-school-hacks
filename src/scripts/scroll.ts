// One frame loop for everything tied to scroll. Native scrolling is never touched; only the drawing eases toward it.
type Tick = (dt: number) => boolean | void;
const ticks = new Set<Tick>();
let frame = 0, last = 0;

function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  let again = false;
  for (const t of ticks) if (t(dt)) again = true;
  frame = again ? requestAnimationFrame(loop) : 0;
}
export function wake() {
  if (frame || document.hidden) return;
  last = performance.now() - 16;
  frame = requestAnimationFrame(loop);
}
/** Runs while it returns true, and again on every scroll or resize. */
export function onTick(t: Tick) {
  ticks.add(t);
  wake();
}
addEventListener('scroll', wake, { passive: true });
addEventListener('resize', wake);
document.addEventListener('visibilitychange', wake);

/** A tall track's progress, 0 when it reaches the top of the screen and 1 when its pinned stage lets go. */
export function progress(track: HTMLElement) {
  const r = track.getBoundingClientRect();
  return Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
}
/** How far an element has crossed the screen: 0 entering from below, 1 gone at the top. */
export function crossing(el: Element) {
  const r = el.getBoundingClientRect();
  return Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height)));
}
export const near = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > -100 && r.top < innerHeight + 100;
};
