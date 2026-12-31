// The arcade: a wall of games, one open at a time. Each game's code loads when it is first opened.
// Best scores stay in this browser; nothing is sent anywhere.
import { $, $$, type Game } from './games/kit';
import { isMuted, setMuted, sound } from './sound';

const load: Record<string, () => Promise<{ init(): Promise<Game> }>> = {
  rush: () => import('./games/rush'), drive: () => import('./games/drive'), carrom: () => import('./games/carrom'),
  fuchka: () => import('./games/fuchka'), find: () => import('./games/find'), clock: () => import('./games/clock'),
};
const running: Record<string, Promise<Game>> = {}, title = document.title;
let now = '';

function open(id: string, focus: boolean) {
  if (id === now) return;
  const was = now;
  void running[was]?.then((g) => g.stop());
  now = id;
  $('#hall').hidden = !!id;
  for (const s of $$('.game')) s.hidden = s.id !== id;
  scrollTo({ top: 0, behavior: 'instant' });
  if (!id) { document.title = title; if (focus) $(`#hall a[href="#${was}"]`)?.focus({ preventScroll: true }); return; }
  const heading = $(`#${id} h2`);
  document.title = `${heading.textContent} | ${title}`;
  if (focus) heading.focus({ preventScroll: true });
  running[id] ??= load[id]().then((m) => m.init());
}
const fromHash = () => { const id = location.hash.slice(1); return id in load ? id : ''; };
addEventListener('hashchange', () => open(fromHash(), true));
open(fromHash(), false);

const mute = $<HTMLButtonElement>('#mute');
const label = () => { mute.textContent = isMuted() ? 'Sound is off' : 'Sound is on'; mute.setAttribute('aria-pressed', String(!isMuted())); };
label();
mute.addEventListener('click', () => { setMuted(!isMuted()); label(); sound.good(); });
