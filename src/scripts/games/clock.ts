// Stop the clock at 6.40, counting in your head.
import { $, best, type Game } from './kit';
import { sound } from '../sound';

export async function init(): Promise<Game> {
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
    sound.knock();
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
    sound.bell();
    note.textContent = 'Counting. Stop at 6.40.';
    tick();
  };
  button.addEventListener('pointerdown', (e) => { if (e.button) return; touched = true; press(); });
  button.addEventListener('click', () => { if (!touched) press(); touched = false; });
  return { stop() { if (from) stop(true); } };
}
