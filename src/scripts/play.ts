// The game zone. Best scores stay in this browser; nothing is sent anywhere.
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const best = {
  get: (k: string) => { try { const v = localStorage.getItem(`hsh-${k}`); return v === null ? null : Number(v); } catch { return null; } },
  set: (k: string, v: number) => { try { localStorage.setItem(`hsh-${k}`, String(v)); } catch { /* storage blocked: no record kept */ } },
};
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
interface District { name: string; bn: string; box: number[] }
const districts: District[] = JSON.parse($('#district-data').textContent!);

/* Rickshaw Rush */
{
  const stage = $('#rush-stage'), cover = $('#rush-cover'), say = $('#rush-say'), play = $<HTMLButtonElement>('#rush-play'), canvas = $<HTMLCanvasElement>('#rush-canvas');
  const showBest = () => { const b = best.get('rush'); $('#rush-best').textContent = b ? `Your best: ${count(b, 'student')}` : ''; };
  showBest();
  let paused = false;
  import('./three/rush').then(({ startRush }) => {
    const game = startRush(canvas, districts.map((d) => d.bn), {
      change(r) { $('#rush-students').textContent = String(r.students); $('#rush-bumps').textContent = String(r.bumps); },
      end(r) {
        const record = r.students > (best.get('rush') ?? 0);
        if (record) best.set('rush', r.students);
        showBest();
        say.textContent = `You picked up ${count(r.students, 'student')} and passed ${count(r.districts, 'district')}.${record ? ' That’s your best yet.' : ''}`;
        cover.hidden = false;
        play.textContent = 'Play again';
        play.focus({ preventScroll: true });
      },
    });
    play.disabled = false;
    play.textContent = 'Play';
    play.addEventListener('click', () => {
      cover.hidden = true;
      if (paused) game.resume(); else game.start();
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
      if (e.key === 'Escape') { pause(); play.focus({ preventScroll: true }); }
    });
    canvas.addEventListener('pointerdown', (e) => { const r = canvas.getBoundingClientRect(); game.steer(e.clientX < r.left + r.width / 2 ? -1 : 1); });
    for (const b of document.querySelectorAll<HTMLButtonElement>('[data-steer]')) b.addEventListener('click', () => game.steer(Number(b.dataset.steer)));
  }).catch(() => {
    say.textContent = 'This game needs 3D graphics, and this browser has them turned off. The two games below work without them.';
    play.hidden = true;
  });
}

/* Find the district */
{
  const map = $<SVGSVGElement>('#find-map'), paths = [...map.querySelectorAll<SVGPathElement>('path')], ask = $('#find-ask'), note = $('#find-note'), go = $<HTMLButtonElement>('#find-go');
  const ROUNDS = 10;
  // on a phone the smallest districts are too small to tap fairly, so they are never the question
  const fair = districts.map((_, i) => i).filter((i) => { const [a, b, c, d] = districts[i].box; return Math.min(c - a, d - b) > 46; });
  let queue: number[] = [], round = 0, right = 0, tries = 0, on = false;
  const showBest = () => { const b = best.get('find'); $('#find-best').textContent = b === null ? '' : `Your best: ${b} out of ${ROUNDS}`; };
  showBest();
  const question = () => {
    const d = districts[queue[round]], bn = document.createElement('span');
    bn.lang = 'bn';
    bn.textContent = d.bn;
    ask.replaceChildren(`${d.name} `, bn);
    $('#find-round').textContent = `${round + 1} of ${ROUNDS}`;
    tries = 0;
  };
  const next = () => {
    round++;
    if (round < ROUNDS) return question();
    on = false;
    const record = right > (best.get('find') ?? -1);
    if (record) best.set('find', right);
    showBest();
    ask.textContent = `${right} out of ${ROUNDS}`;
    $('#find-round').textContent = '';
    note.textContent = right === ROUNDS ? 'Every single one. You could drive a rickshaw anywhere.' : right > 6 ? 'You know your way around.' : 'The map changes nothing between games, so try again.';
    go.textContent = 'Play again';
    go.hidden = false;
    go.focus({ preventScroll: true });
  };
  go.addEventListener('click', () => {
    queue = [...fair].sort(() => Math.random() - 0.5).slice(0, ROUNDS);
    round = right = 0;
    on = true;
    go.hidden = true;
    note.textContent = 'Tap it on the map. You get two tries.';
    for (const p of paths) p.classList.remove('found', 'missed');
    question();
    map.scrollIntoView({ block: 'nearest' });
  });
  const guess = (i: number) => {
    if (!on) return;
    const want = queue[round];
    if (i === want) {
      paths[i].classList.add('found');
      if (tries === 0) right++;
      note.textContent = tries === 0 ? `Yes, that’s ${districts[i].name}.` : `Got it. ${districts[i].name} counts only on the first try.`;
      return next();
    }
    tries++;
    if (tries < 2) { note.textContent = `That’s ${districts[i].name}. One more try.`; return; }
    paths[want].classList.add('missed');
    note.textContent = `That’s ${districts[i].name}. ${districts[want].name} is the one that just turned yellow.`;
    next();
  };
  map.addEventListener('click', (e) => {
    const hit = paths.indexOf(e.target as SVGPathElement);
    if (!on || (hit < 0 && e.detail === 0)) return;
    // a fingertip is wider than some districts: a tap that lands just beside the right one counts
    const want = paths[queue[round]], m = map.getScreenCTM()!.inverse();
    const close = hit !== queue[round] && matchMedia('(pointer: coarse)').matches && Array.from({ length: 8 }, (_, k) => new DOMPoint(e.clientX + Math.cos(k * 0.785) * 11, e.clientY + Math.sin(k * 0.785) * 11).matrixTransform(m)).some((p) => want.isPointInFill(p));
    if (close) guess(queue[round]); else if (hit >= 0) guess(hit);
  });
  const middle = districts.map(({ box: [a, b, c, d] }) => [(a + c) / 2, (b + d) / 2]);
  let at = districts.findIndex((d) => d.name === 'Dhaka');
  map.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return guess(at); }
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!dir) return;
    e.preventDefault();
    let to = at, score = Infinity;
    middle.forEach(([x, y], i) => {
      const dx = x - middle[at][0], dy = y - middle[at][1], ahead = dx * dir[0] + dy * dir[1], off = Math.abs(dx * dir[1]) + Math.abs(dy * dir[0]);
      if (i !== at && ahead > 0 && ahead + off * 2 < score) { score = ahead + off * 2; to = i; }
    });
    paths[at].tabIndex = -1;
    at = to;
    paths[at].tabIndex = 0;
    paths[at].focus();
  });
}

/* Stop the clock */
{
  const GOAL = 6.4, digits = $('#clock-digits'), button = $<HTMLButtonElement>('#clock-go'), note = $('#clock-note');
  const showBest = () => { const b = best.get('clock'); $('#clock-best').textContent = b === null ? '' : `Your best: ${b.toFixed(2)} seconds off`; };
  showBest();
  let from = 0, frame = 0;
  const tick = () => {
    const t = (performance.now() - from) / 1000;
    // the numbers show for two seconds, then you count on your own
    digits.textContent = t < 2 ? t.toFixed(2) : '?.??';
    if (t < 2) frame = requestAnimationFrame(tick);
    else frame = window.setTimeout(() => stop(true), (20 - t) * 1000);
  };
  const stop = (late = false) => {
    const t = (performance.now() - from) / 1000, off = Math.abs(t - GOAL), shown = Number(off.toFixed(2));
    cancelAnimationFrame(frame);
    clearTimeout(frame);
    from = 0;
    button.textContent = 'Try again';
    digits.textContent = late ? 'zzz' : t.toFixed(2);
    if (late) { note.textContent = 'Twenty seconds went by. Did you fall asleep?'; return; }
    const record = shown < (best.get('clock') ?? Infinity);
    if (record) best.set('clock', shown);
    showBest();
    note.textContent = shown === 0 ? 'Exactly 6.40. Nobody will believe you.' : `${shown.toFixed(2)} seconds too ${t > GOAL ? 'late' : 'early'}.${record ? ' That’s your best yet.' : ''}`;
  };
  // pointerdown, not click: a click waits for the finger to lift
  let touched = false;
  const press = () => {
    if (from) return stop();
    from = performance.now();
    button.textContent = 'Stop!';
    note.textContent = 'Counting. Stop at 6.40.';
    tick();
  };
  button.addEventListener('pointerdown', (e) => { if (e.button) return; touched = true; press(); });
  button.addEventListener('click', () => { if (!touched) press(); touched = false; });
}
