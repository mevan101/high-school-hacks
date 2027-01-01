import { $, $$, best, buzz, count, districts, dropCard, offerCard, report, type Game } from './kit';
import { petals, word } from '../fx';
import { DESIGNS, sample } from '../rickart';
import { sound } from '../sound';

export async function init(): Promise<Game> {
  const stage = $('#rush-stage'), cover = $('#rush-cover'), say = $('#rush-say'), play = $<HTMLButtonElement>('#rush-play'), canvas = $<HTMLCanvasElement>('#rush-canvas'), bell = $<HTMLButtonElement>('#rush-bell');
  const showBest = () => { const b = best.get('rush-points'); $('#rush-best').textContent = b ? `Your best: ${count(b, 'point')}` : ''; };
  showBest();
  let paused = false, game: ReturnType<typeof import('../three/rush')['startRush']>, streak = 0, last = 0;
  try {
    const { startRush } = await import('../three/rush');
    game = startRush(canvas, districts.map((d) => d.bn), {
      change(r, why) {
        $('#rush-points').textContent = String(r.points);
        $('#rush-bumps').textContent = String(r.bumps);
        bell.style.setProperty('--full', String(r.bell));
        bell.disabled = r.bell < 1;
        stage.dataset.time = ['day', 'dusk', 'night', 'dusk'][r.districts % 4];
        const times = $('#rush-times'), at = game?.where() ?? { x: 0, y: 0 };
        if (times.dataset.x !== String(r.times)) { times.dataset.x = String(r.times); $('#rush-times b').textContent = String(r.times); if (r.times > 1) word(`×${r.times}`, at.x + 70, at.y - 40, 48, '#fffaf0'); }
        const now = performance.now();
        if (why === 'flower') { streak = now - last < 600 ? streak + 1 : 0; last = now; sound.pick(streak); }
        if (why === 'student') { sound.good(); petals(at.x, at.y, 7, 0.7); word(`+${10 * r.times}`, at.x, at.y - 24); }
        if (why === 'district') { sound.good(); petals(at.x, at.y - 60, 26); word(districts.find((d) => d.bn === r.place)?.name ?? '', at.x, at.y - 90, 52, '#fffaf0'); }
        if (why === 'cha') { sound.good(); word('Cha! Bump mended', at.x, at.y - 40, 34); }
        if (why === 'jump') sound.jump();
        if (why === 'bell') sound.bell();
        if (why === 'bump') { sound.bad(); buzz(60); stage.classList.remove('bumped'); void stage.offsetWidth; stage.classList.add('bumped'); }
      },
      end(r) {
        const { better: record, words } = report('rush', r.points);
        offerCard('rush', String(r.points), `${count(r.students, 'student')} and ${count(r.flowers, 'flower')} picked up`);
        showBest();
        say.textContent = `${count(r.points, 'point')}: ${count(r.students, 'student')}, ${count(r.flowers, 'flower')} and ${count(r.districts, 'district')}.${record ? ' That’s your best yet.' : ''}${words}`;
        cover.hidden = false;
        play.textContent = 'Play again';
        play.focus({ preventScroll: true });
        if (record) sound.win();
      },
    });
  } catch {
    say.textContent = 'This game needs 3D graphics, and this browser has them turned off. Carrom, the fuchka stall, the map and the clock work without them.';
    play.hidden = true;
    $('#rush-designs').hidden = true;
    return { stop() {} };
  }
  play.disabled = false;
  play.textContent = 'Play';
  $$<HTMLInputElement>('[name=rush-design]').forEach((r, i) => {
    sample(r.parentElement!.querySelector('canvas')!, DESIGNS[i]);
    r.checked = i === (best.get('design') ?? 0);
    if (r.checked && i) game.dress(i);
    r.addEventListener('change', () => { best.set('design', i); game.dress(i); sound.tick(); });
  });
  play.addEventListener('click', () => {
    cover.hidden = true;
    if (paused) game.resume(); else { dropCard('rush'); game.start(); }
    paused = false;
    stage.focus({ preventScroll: true });
    stage.scrollIntoView({ block: 'start' });
  });
  const pause = () => {
    if (!game.pause()) return;
    paused = true;
    say.textContent = 'Paused.';
    play.textContent = 'Carry on';
    cover.hidden = false;
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('blur', pause);
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(); }).observe(stage);
  addEventListener('keydown', (e) => {
    if (!game.playing) return;
    const by = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 }[e.key];
    if (by) { e.preventDefault(); if (!e.repeat) game.steer(by); }
    if (['ArrowUp', 'w', 'W', ' '].includes(e.key) && !(e.target instanceof HTMLButtonElement && e.key === ' ')) { e.preventDefault(); if (!e.repeat) game.jump(); }
    if (['ArrowDown', 'b', 'B'].includes(e.key)) { e.preventDefault(); game.ring(); }
    if (e.key === 'Escape') { pause(); play.focus({ preventScroll: true }); }
  });
  // swipe sideways to steer and up to hop; a plain tap steers toward the side you tapped
  let from: { x: number; y: number } | null = null, swiped = false; // one long swipe can cross two lanes
  canvas.addEventListener('pointerdown', (e) => { swiped = false; from = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!from) return;
    let dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (dy < -26 && -dy > Math.abs(dx)) { game.jump(); from = null; return; }
    // a fast swipe can arrive as a single move, so what is left over counts toward the second lane
    for (let need = swiped ? 90 : 26; Math.abs(dx) > need; need = 90) { const way = Math.sign(dx); game.steer(way); swiped = true; dx -= way * need; from = { x: e.clientX - dx, y: e.clientY }; }
  });
  canvas.addEventListener('pointerup', (e) => { if (from && !swiped) { const r = canvas.getBoundingClientRect(); game.steer(e.clientX < r.left + r.width / 2 ? -1 : 1); } from = null; });
  canvas.addEventListener('pointercancel', () => { from = null; });
  for (const b of $$<HTMLButtonElement>('[data-steer]')) b.addEventListener('pointerdown', () => game.steer(Number(b.dataset.steer)));
  for (const b of $$<HTMLButtonElement>('[data-steer]')) b.addEventListener('click', (e) => { if (e.detail === 0) game.steer(Number(b.dataset.steer)); });
  $('#rush-jump').addEventListener('pointerdown', () => game.jump());
  $('#rush-jump').addEventListener('click', (e) => { if (e.detail === 0) game.jump(); });
  $('#rush-pause').addEventListener('click', () => { pause(); play.focus({ preventScroll: true }); });
  bell.addEventListener('click', () => game.ring());
  return { stop: pause };
}
