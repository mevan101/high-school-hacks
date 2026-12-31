// Drive the rickshaw: a first taste of programming. Put steps in order, teach it a trick, press go.
import { $, $$, best, buzz, report, type Game } from './kit';
import { petalsFrom } from '../fx';
import { levels } from '../../data/levels';
import { sound } from '../sound';

const NAMES: Record<string, string> = { F: 'Forward', L: 'Turn left', R: 'Turn right', T: 'Trick' };
export async function init(): Promise<Game> {
  const say = $('#drive-say'), go = $<HTMLButtonElement>('#drive-go');
  let town: ReturnType<typeof import('../three/town')['startTown']>;
  try {
    const { startTown } = await import('../three/town');
    await document.fonts.load('800 96px "Anek Bangla Variable"', 'স্কুল').catch(() => {});
    town = startTown($<HTMLCanvasElement>('#drive-canvas'), best.get('design') ?? 0);
  } catch {
    say.textContent = 'This game needs 3D graphics, and this browser has them turned off.';
    $('#drive-panel').hidden = true;
    return { stop() {} };
  }
  let level = 0, open = Math.min(levels.length - 1, best.get('drive') ?? 0), rows: [string[], string[]] = [[], []], row: 0 | 1 = 0, running = false, misses = 0;
  const lists = [$('#drive-main'), $('#drive-trick')];
  const room = (r: number) => (r ? levels[level].trick : levels[level].main);

  function render() {
    lists.forEach((list, r) => {
      list.replaceChildren(...Array.from({ length: room(r) }, (_, i) => {
        const li = document.createElement('li'), s = rows[r][i];
        li.dataset.at = `${r}-${i}`;
        if (s) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'move'; b.dataset.step = s; b.disabled = running;
          b.setAttribute('aria-label', `${NAMES[s]}, step ${i + 1}. Remove`);
          b.addEventListener('click', () => { rows[r].splice(i, 1); row = r as 0 | 1; sound.tick(); render(); (lists[r].querySelectorAll('button')[Math.min(i, rows[r].length - 1)] ?? $('[data-add=F]')).focus(); });
          li.append(b);
        }
        return li;
      }));
      list.parentElement!.classList.toggle('active', row === r && levels[level].trick > 0);
    });
    const t = levels[level].trick > 0;
    $('#drive-trick-row').hidden = $('[data-add=T]').hidden = !t;
    $$<HTMLButtonElement>('[data-row]').forEach((b) => { b.hidden = !t; b.setAttribute('aria-pressed', String(Number(b.dataset.row) === row)); });
    $$<HTMLButtonElement>('[data-add]').forEach((b) => { b.disabled = running || rows[row].length >= room(row); });
    $$<HTMLButtonElement>('[data-level]').forEach((b, i) => { b.disabled = i > open; b.setAttribute('aria-current', String(i === level)); });
    go.textContent = running ? 'Stop' : 'Go';
    $('#drive-answer').hidden = misses < 3 || running;
  }
  function load(n: number) {
    level = n; rows = [[], []]; row = 0; running = false; misses = 0;
    town.load(levels[n]);
    say.textContent = levels[n].hint;
    $('#drive-next').hidden = true;
    render();
  }
  const mark = (at?: string) => { for (const li of $$('.slots li')) li.classList.toggle('now', li.dataset.at === at); };
  async function run() {
    running = true; town.reset(); render(); say.textContent = 'Driving.';
    // the trick may call itself, so steps wait in a stack and the ride gives up after 120
    const stack = rows[0].map((s, i) => [s, `0-${i}`]).reverse();
    let words = '', won = false;
    for (let n = 0; stack.length && n < 120; n++) {
      const [s, at] = stack.pop()!;
      mark(at);
      if (s === 'T') { stack.push(...rows[1].map((q, i) => [q, `1-${i}`]).reverse()); sound.tick(); await new Promise((r) => setTimeout(r, 110)); if (!running) return; continue; }
      const what = await town.go(s as 'F');
      if (what === 'stopped') return;
      if (what === 'student') sound.good(); else if (what === 'ok') sound.tick();
      if (what === 'blocked') { sound.bad(); buzz(60); words = 'There’s no road there. Tap a step to take it out, then try again.'; break; }
      if (what === 'school') { won = true; break; }
      if (what === 'waiting') words = 'You passed the school, but a student is still waiting.';
    }
    running = false; mark();
    if (won) {
      sound.win(); petalsFrom($('#drive-canvas'), 40, 1.5);
      const first = level + 1 > (best.get('drive-solved') ?? 0), more = first ? report('drive', level + 1).words : '';
      const used = rows[0].length + rows[1].length;
      open = Math.max(open, Math.min(levels.length - 1, level + 1)); best.set('drive', open);
      say.textContent = level === levels.length - 1 ? `Everyone’s at school, in ${used} steps. That was the last one. You just wrote real programs.` : `Everyone’s at school, in ${used} ${used === 1 ? 'step' : 'steps'}.`;
      say.textContent += more;
      const next = $<HTMLButtonElement>('#drive-next'); next.hidden = level === levels.length - 1;
      render(); if (!next.hidden) next.focus({ preventScroll: true });
      void town.cheer();
    } else { misses++; say.textContent = words || (rows[0].length ? 'The steps ran out before the school.' : 'Add a step first.'); render(); }
  }
  $$<HTMLButtonElement>('[data-add]').forEach((b) => b.addEventListener('click', () => { if (rows[row].length < room(row)) { rows[row].push(b.dataset.add!); sound.tick(); render(); } }));
  $$<HTMLButtonElement>('[data-row]').forEach((b) => b.addEventListener('click', () => { row = Number(b.dataset.row) as 0 | 1; render(); }));
  $$<HTMLButtonElement>('[data-level]').forEach((b, i) => b.addEventListener('click', () => load(i)));
  const halt = () => { running = false; town.reset(); mark(); render(); };
  go.addEventListener('click', () => { if (running) { halt(); say.textContent = 'Stopped.'; } else void run(); });
  $('#drive-clear').addEventListener('click', () => { halt(); rows = [[], []]; row = 0; say.textContent = levels[level].hint; render(); });
  $('#drive-next').addEventListener('click', () => { load(level + 1); $('[data-add=F]').focus({ preventScroll: true }); });
  $('#drive-answer').addEventListener('click', () => { const [a, b] = levels[level].answer; rows = [[...a], [...b]]; misses = 0; say.textContent = 'Here’s one way. Press go and watch what each step does.'; render(); });
  // building a program from the keyboard, only while one of the game's own buttons has focus so arrows still scroll the page
  $('#drive-panel').addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const step = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R', t: 'T', T: 'T' }[e.key];
    if (step) { e.preventDefault(); $<HTMLButtonElement>(`[data-add=${step}]:not([hidden])`)?.click(); }
    if (e.key === 'Backspace' && !running && rows[row].length) { e.preventDefault(); rows[row].pop(); sound.tick(); render(); if (document.activeElement === document.body) $('[data-add=F]').focus(); }
  });
  load(open);
  return { stop() { if (running) halt(); } };
}
