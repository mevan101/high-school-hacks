// The arcade: a wall of games, one open at a time. Each game's code loads when it is first opened.
// Best scores stay in this browser; nothing is sent anywhere.
// Sections are called game-rush and so on, not rush: when a link's # names a real element, the browser jumps to it
// and can take keyboard focus off the heading.
import { $, $$, showFlowers, type Game } from './games/kit';
import { isMuted, setMuted, sound } from './sound';

const load: Record<string, () => Promise<{ init(): Promise<Game> }>> = {
  rush: () => import('./games/rush'), drive: () => import('./games/drive'), carrom: () => import('./games/carrom'),
  fuchka: () => import('./games/fuchka'), find: () => import('./games/find'), clock: () => import('./games/clock'),
};
const running: Record<string, Promise<Game | null>> = {}, title = document.title;
let now = '';

function open(id: string, focus: boolean) {
  if (id === now) return;
  if (document.fullscreenElement) void document.exitFullscreen();
  const was = now;
  void running[was]?.then((g) => g?.stop());
  now = id;
  $('#hall').hidden = !!id;
  for (const s of $$('.game')) s.hidden = s.id !== `game-${id}`;
  scrollTo({ top: 0, behavior: 'instant' });
  if (!id) { document.title = title; showFlowers(); if (focus) $(`#hall a[href="#${was}"]`)?.focus({ preventScroll: true }); return; }
  const heading = $(`#game-${id} h1`);
  document.title = `${heading.textContent} | ${title}`;
  if (focus) heading.focus({ preventScroll: true });
  if (id in running) { void running[id].then((g) => { if (now === id) g?.resume?.(); }); return; }
  // until a game has loaded its buttons can't be pressed, so no tap is silently lost
  const parts = [...heading.closest('.wrap')!.children].filter((el) => !el.contains(heading)) as HTMLElement[];
  for (const el of parts) el.inert = true;
  // Starting a 3D game can hold up a slow device for seconds, so the page is painted first,
  // and a game the player has already left waits until they come back.
  running[id] = load[id]().then(async (m) => {
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));
    if (now === id) return m.init();
    delete running[id];
    return null;
  });
  running[id].then((g) => { if (g) for (const el of parts) el.inert = false; }, () => {
    delete running[id];
    $(`#game-${id} [role=status]`).textContent = 'This game didn’t load. Check your connection and refresh the page.';
  });
}
showFlowers();
// iPhones can't put a page element on the full screen, so the button isn't there
if (document.fullscreenEnabled) for (const b of $$('[data-full]')) {
  b.hidden = false;
  b.addEventListener('click', () => { if (document.fullscreenElement) void document.exitFullscreen(); else void b.closest('.game')!.requestFullscreen().catch(() => { b.hidden = true; }); });
}
document.addEventListener('fullscreenchange', () => { for (const b of $$('[data-full]')) b.textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; });
const fromHash = () => { const id = location.hash.slice(1); return id in load ? id : ''; };
addEventListener('hashchange', () => open(fromHash(), true));
open(fromHash(), false);

const mute = $<HTMLButtonElement>('#mute');
const label = () => { mute.textContent = isMuted() ? 'Sound is off' : 'Sound is on'; mute.setAttribute('aria-pressed', String(!isMuted())); };
label();
mute.addEventListener('click', () => { setMuted(!isMuted()); label(); sound.good(); });
