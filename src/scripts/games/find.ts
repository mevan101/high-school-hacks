// Find the district: ten names, two tries each, only the first try scores.
import { $, best, buzz, districts, dropCard, offerCard, report, shuffle, type Game } from './kit';
import { petalsFrom, word } from '../fx';
import { sound } from '../sound';

export async function init(): Promise<Game> {
  const map = $<SVGSVGElement>('#find-map'), paths = [...map.querySelectorAll<SVGPathElement>('path')], ask = $('#find-ask'), note = $('#find-note'), go = $<HTMLButtonElement>('#find-go');
  const ROUNDS = 10, grid = $('.find-grid');
  // on a phone the smallest districts are too small to tap fairly, so they are never the question
  const fair = districts.map((_, i) => i).filter((i) => { const [a, b, c, d] = districts[i].box; return Math.min(c - a, d - b) > 46; });
  let queue: number[] = [], round = 0, right = 0, tries = 0, on = false, streak = 0, missed: string[] = [];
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
    on = false; grid.classList.remove('on');
    const { words } = report('find', right);
    offerCard('find', `${right}/${ROUNDS}`, 'districts found on the map');
    showBest();
    ask.textContent = `${right} out of ${ROUNDS}`;
    $('#find-round').textContent = '';
    note.textContent = right === ROUNDS ? 'Every single one. You could drive a rickshaw anywhere.' : `Look again at ${missed.length > 1 ? `${missed.slice(0, -1).join(', ')} and ${missed.at(-1)}` : missed[0]}.`;
    note.textContent += words;
    go.textContent = 'Play again';
    go.hidden = false;
    go.focus({ preventScroll: true });
  };
  go.addEventListener('click', () => {
    dropCard('find');
    queue = shuffle(fair).slice(0, ROUNDS);
    round = right = streak = 0; missed = [];
    on = true; grid.classList.add('on');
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
      sound.good();
      paths[i].classList.add('found');
      if (tries === 0) { right++; streak++; petalsFrom(paths[i], 12); if (streak > 2) { const r = paths[i].getBoundingClientRect(); word(`${streak} in a row`, r.left + r.width / 2, r.top - 6, 34); } }
      note.textContent = tries === 0 ? `Yes, that’s ${districts[i].name}.` : `Got it. ${districts[i].name} counts only on the first try.`;
      return next();
    }
    tries++; streak = 0; if (tries === 1) missed.push(districts[want].name);
    sound.bad(); buzz(50);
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
  return { stop() {}, resume() { if (on) map.scrollIntoView({ block: 'nearest' }); } };
}
