// Stop the clock at 6.40, counting in your head. The dial shows one turn of ten seconds and where your last tries landed.
import { $, best, dropCard, offerCard, report, sharp, type Game } from './kit';
import { petalsFrom } from '../fx';
import { C } from '../draw';
import { sound } from '../sound';

export async function init(): Promise<Game> {
  const GOAL = 6.4, SIZE = 640, MID = 320, TOP = -Math.PI / 2;
  const digits = $('#clock-digits'), button = $<HTMLButtonElement>('#clock-go'), note = $('#clock-note'), canvas = $<HTMLCanvasElement>('#clock-dial');
  const showBest = () => { const b = best.get('clock'); $('#clock-best').textContent = b === null ? '' : `Your best: ${b.toFixed(2)} seconds off`; };
  showBest();
  let from = 0, frame = 0, timer = 0, landed: number | null = null;
  const tries: number[] = [], turn = (t: number) => TOP + (t / 10) * Math.PI * 2;
  const c = sharp(canvas, SIZE, SIZE, () => draw());

  function draw() {
    const t = from ? (performance.now() - from) / 1000 : (landed ?? 0), hidden = from > 0 && t > 2;
    c.clearRect(0, 0, SIZE, SIZE);
    const disc = (r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(MID, MID + 24, r, 0, 7); c.fill(); };
    // a stopwatch: crown, shoulder button, yellow case, white face
    c.fillStyle = C.teal; c.beginPath(); c.roundRect(MID - 34, 2, 68, 62, 14); c.fill();
    c.save(); c.translate(MID, MID + 24); c.rotate(0.72); c.fillStyle = C.red; c.beginPath(); c.roundRect(-24, -316, 48, 40, 10); c.fill(); c.restore();
    disc(284, C.yolk); disc(244, C.white);
    c.save(); c.translate(MID, MID + 24);
    if (landed !== null && !from) { // the slice between the goal and where the hand stopped
      const a = turn(Math.min(landed, GOAL)), b = turn(Math.min(Math.max(landed, GOAL), Math.min(landed, GOAL) + 10));
      c.fillStyle = Math.abs(landed - GOAL) <= 0.4 ? '#7fd3a4' : '#ffb3a3'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 236, a, b); c.fill();
    }
    for (let i = 0; i < 50; i++) { const big = i % 5 === 0, a = turn(i / 5); c.strokeStyle = C.ink; c.lineWidth = big ? 8 : 3; c.beginPath(); c.moveTo(Math.cos(a) * (big ? 204 : 218), Math.sin(a) * (big ? 204 : 218)); c.lineTo(Math.cos(a) * 232, Math.sin(a) * 232); c.stroke(); }
    c.fillStyle = C.ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 46px "Anek Latin Variable", sans-serif';
    for (let i = 0; i < 10; i++) c.fillText(String(i), Math.cos(turn(i)) * 172, Math.sin(turn(i)) * 172 + 4);
    // the goal: a pink flag on the rim
    c.save(); c.rotate(turn(GOAL)); c.fillStyle = C.pink; c.beginPath(); c.moveTo(236, 0); c.lineTo(278, -20); c.lineTo(278, 20); c.fill(); c.restore();
    tries.slice(-6, -1).forEach((x) => { c.fillStyle = C.teal; c.beginPath(); c.arc(Math.cos(turn(x)) * 262, Math.sin(turn(x)) * 262, 8, 0, 7); c.fill(); });
    if (hidden) { c.fillStyle = C.teal; c.beginPath(); c.arc(0, 0, 244, 0, 7); c.fill(); c.fillStyle = C.white; c.font = '800 260px "Anek Latin Variable", sans-serif'; c.fillText('?', 0, 18); }
    else { c.save(); c.rotate(turn(t) - TOP); c.fillStyle = C.red; c.beginPath(); c.moveTo(-9, 40); c.lineTo(-5, -196); c.lineTo(5, -196); c.lineTo(9, 40); c.fill(); c.restore(); c.fillStyle = C.ink; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); }
    c.restore();
  }
  const tick = () => {
    const t = (performance.now() - from) / 1000;
    digits.textContent = t < 2 ? t.toFixed(2) : '?.??';
    draw();
    if (t < 2) frame = requestAnimationFrame(tick);
  };
  const stop = (late = false) => {
    const t = (performance.now() - from) / 1000, shown = Number(Math.abs(t - GOAL).toFixed(2));
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    from = 0;
    button.textContent = 'Try again';
    digits.textContent = late ? 'zzz' : t.toFixed(2);
    landed = late ? null : t;
    if (late) { note.textContent = 'Twenty seconds went by. Did you fall asleep?'; draw(); return; }
    tries.push(t); draw();
    sound.knock();
    const { better, words } = report('clock', shown);
    if (shown <= 0.4) petalsFrom(canvas, 30, 1.4);
    showBest();
    offerCard('clock', t.toFixed(2), `${shown.toFixed(2)} seconds off, counting in my head`);
    note.textContent = shown === 0 ? `Exactly 6.40. Nobody will believe you.${words}` : `${shown.toFixed(2)} seconds too ${t > GOAL ? 'late' : 'early'}.${better ? ' That’s your best yet.' : ''}${words}`;
  };
  const reset = () => { cancelAnimationFrame(frame); clearTimeout(timer); from = 0; landed = null; button.textContent = 'Start'; digits.textContent = '0.00'; note.textContent = ''; draw(); };
  // pointerdown, not click: a click waits for the finger to lift
  let touched = false;
  const press = () => {
    if (from) return stop();
    from = performance.now();
    dropCard('clock');
    button.textContent = 'Stop!';
    sound.bell();
    note.textContent = 'Counting. Stop at 6.40.';
    timer = window.setTimeout(() => stop(true), 20000);
    tick();
  };
  button.addEventListener('pointerdown', (e) => { if (e.button) return; touched = true; press(); });
  button.addEventListener('click', (e) => { if (!touched || !e.detail) press(); touched = false; });
  document.fonts.load('800 46px "Anek Latin Variable"').then(draw, draw);
  return { stop() { if (from) reset(); } };
}
