// The fuchka stall. Fill each shell in the order the customer says it; later customers say it only once.
import { $, $$, best, buzz, count, dropCard, offerCard, report, sharp, shuffle, type Game } from './kit';
import { petals, word } from '../fx';
import { C, flower } from '../draw';
import { sound } from '../sound';

type Ctx = CanvasRenderingContext2D;
const ITEMS = ['Potato', 'Peas', 'Onion', 'Chilli', 'Egg', 'Tok'] as const;
type Item = (typeof ITEMS)[number];
const LONG = 60, W = 900, H = 430;
const blob = (c: Ctx, x: number, y: number, rx: number, ry: number, color: string, turn = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, 7); c.fill(); };
/** Each filling, about 100 across. The same drawing is used on the button, in the order and in the shell. */
const art: Record<Item, (c: Ctx) => void> = {
  Potato(c) { for (const [x, y, r] of [[-20, 8, 26], [18, 10, 28], [0, -10, 27]]) blob(c, x, y, r, r * 0.8, '#e9b949'); for (const [x, y] of [[-22, 2], [12, 6], [2, -16], [24, 14], [-8, 16]]) blob(c, x, y, 6, 4, '#f8dc8c'); for (const [x, y] of [[-10, -6], [18, -2], [-28, 12], [6, 18]]) blob(c, x, y, 2.6, 2.6, '#a5541a'); },
  Peas(c) { for (const [x, y] of [[-26, 10], [-4, 16], [20, 12], [-15, -8], [8, -6], [28, -6], [-2, -26]]) { blob(c, x, y, 13, 13, '#c98f3a'); blob(c, x - 3, y - 4, 7, 6, '#efc678'); } },
  Onion(c) { c.lineWidth = 7; c.lineCap = 'round'; for (const [x, y, r, a] of [[-12, 8, 26, 0.3], [16, 2, 22, 2.4], [2, -8, 30, 4.4], [4, 18, 18, 5.4]]) { c.strokeStyle = '#c2447f'; c.beginPath(); c.arc(x, y, r, a, a + 2.3); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fbe3ee'; c.beginPath(); c.arc(x, y, r - 1, a, a + 2.3); c.stroke(); c.lineWidth = 7; } },
  Chilli(c) { for (const [x, y, a] of [[-14, 6, -0.5], [14, -4, 0.4], [4, 20, -0.1]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#1f9a4c'; c.beginPath(); c.moveTo(-32, -4); c.quadraticCurveTo(0, -18, 34, 6); c.quadraticCurveTo(0, 8, -32, 6); c.fill(); c.fillStyle = '#0a6b46'; c.fillRect(-43, -3, 13, 6); c.restore(); } },
  Egg(c) { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * 7.4; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.75); c.rotate(a * 1.7); c.fillStyle = i % 3 ? '#fffaf0' : '#ffbe1a'; c.strokeStyle = 'rgb(160 110 40 / 0.4)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-10, -3.5, 20, 7, 3.5); c.fill(); c.stroke(); c.restore(); } },
  Tok(c) { c.fillStyle = '#7a3512'; c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(34, 0, 32, 34, 0, 34); c.bezierCurveTo(-32, 34, -34, 0, 0, -42); c.fill(); blob(c, -11, 10, 6, 11, '#c0703a', 0.3); },
};
const picture = (canvas: HTMLCanvasElement, item: Item) => { const c = canvas.getContext('2d')!; c.clearRect(0, 0, canvas.width, canvas.height); c.save(); c.translate(canvas.width / 2, canvas.height / 2); c.scale(canvas.width / 104, canvas.width / 104); art[item](c); c.restore(); };
const PEOPLE = [[C.pink, C.yolk, '#cf9259', 1], [C.teal, '#1c1512', '#b9774a', 0], [C.red, '#3a2318', '#e0a968', 2], [C.green, C.pink, '#98603a', 1], [C.white, '#1c1512', '#cf9259', 0], [C.orange, C.ink, '#b9774a', 2]] as const;

export async function init(): Promise<Game> {
  const canvas = $<HTMLCanvasElement>('#fuchka-canvas'), list = $('#fuchka-order'), say = $('#fuchka-say'), go = $<HTMLButtonElement>('#fuchka-go'), buttons = $$<HTMLButtonElement>('[data-item]');
  let on = false, paused = false, order: Item[] = [], done = 0, plates = 0, left = LONG, last = 0, frame = 0, face = 0, came = -9, happy = -9, wrong = -9, hide = 0, clock = 0, clean = true, added = -9, due = 0;
  const c = sharp(canvas, W, H, () => draw());

  function draw() {
    c.fillStyle = '#ffd98a'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#ffd07a' : '#ffe0a0'; c.fillRect(i * 130, 0, 130, H); }
    // customer
    const [body, hair, skin, style] = PEOPLE[face % PEOPLE.length], enter = Math.min(1, (clock - came) / 0.35), jump = Math.max(0, Math.sin(Math.min(1, (clock - happy) / 0.45) * Math.PI)) * 46, no = Math.max(0, 1 - (clock - wrong) / 0.4);
    if (on || paused || plates) {
      c.save(); c.translate(230 - (1 - enter) * 420 + Math.sin(clock * 60) * no * 8, 150 - jump);
      c.fillStyle = body; c.beginPath(); c.moveTo(-94, 290); c.quadraticCurveTo(-70, 110, -40, 74); c.lineTo(40, 74); c.quadraticCurveTo(70, 110, 94, 290); c.fill();
      if (style === 2) blob(c, 0, -92, 32, 32, hair);
      if (style === 1) { blob(c, 0, 10, 93, 92, hair); c.fillStyle = hair; c.beginPath(); c.moveTo(-70, 60); c.lineTo(70, 60); c.lineTo(88, 122); c.lineTo(-88, 122); c.fill(); }
      blob(c, 0, style === 1 ? 16 : 6, style === 1 ? 70 : 82, style === 1 ? 72 : 82, skin);
      if (style !== 1) { c.fillStyle = hair; c.beginPath(); c.arc(0, 2, 86, Math.PI * 1.02, Math.PI * 1.98); c.quadraticCurveTo(20, -46, -84, -4); c.fill(); }
      for (const x of [-26, 26]) blob(c, x, 10, 8, no ? 5 : 11, C.ink);
      c.strokeStyle = C.ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); if (no) { c.moveTo(-14, 44); c.lineTo(14, 44); } else c.arc(0, 24, 25, 0.35, Math.PI - 0.35); c.stroke();
      c.restore();
    }
    // counter with a painted front, and a stack of empty shells
    c.fillStyle = C.red; c.fillRect(0, 318, W, 112); c.fillStyle = C.yolk; c.fillRect(0, 306, W, 16);
    for (let i = 0; i < 9; i++) flower(c, 50 + i * 100, 376, 34, i % 2 ? [C.white, C.pink, C.yolk] : [C.yolk, C.white, C.pink]);
    // the plate and the shell being filled
    blob(c, 590, 296, 224, 30, 'rgb(60 28 8 / 0.25)'); blob(c, 590, 284, 218, 32, '#ffffff'); blob(c, 590, 281, 176, 22, '#e5eef0');
    const lift = clock - happy < 0.45 ? -Math.sin(((clock - happy) / 0.45) * Math.PI) * 30 : 0;
    c.save(); c.translate(590, 214 + lift); c.scale(0.76, 0.76);
    blob(c, 0, 0, 108, 104, '#d9973c'); blob(c, -8, -8, 98, 92, '#efb95c');
    for (const [x, y] of [[-70, 30], [-54, 58], [60, 52], [78, 18], [-82, -6], [30, 82], [-16, 88]]) blob(c, x, y, 7, 6, '#d08a2e');
    c.fillStyle = '#6b3510'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 1 : 0.9; c.lineTo(Math.cos(a) * 76 * r, -26 + Math.sin(a) * 56 * r); } c.fill();
    order.slice(0, done).forEach((item, i) => { const drop = i === done - 1 ? Math.max(0, 1 - (clock - added) / 0.16) : 0; c.save(); c.translate([0, -26, 26, -8, 14, 0][i % 6], -16 - i * 9 - drop * drop * 150); c.scale(0.95, 0.82); art[item](c); c.restore(); });
    c.restore();
    // striped awning
    for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? C.white : C.pink; c.fillRect(i * 60, 0, 60, 26); c.beginPath(); c.arc(i * 60 + 30, 25, 30, 0, Math.PI); c.fill(); }
  }
  function show() {
    const secret = hide > 0 && clock > hide;
    list.replaceChildren(...order.map((item, i) => {
      const li = document.createElement('li'); li.classList.toggle('done', i < done); li.classList.toggle('next', i === done && !secret);
      if (secret && i >= done) { li.classList.add('secret'); li.innerHTML = '<span aria-hidden="true">?</span><span class="sr">Hidden</span>'; return li; }
      const pic = document.createElement('canvas'); pic.width = pic.height = 104; pic.setAttribute('aria-hidden', 'true'); picture(pic, item); li.append(pic, item);
      return li;
    }));
    $('#fuchka-plates').textContent = String(plates);
  }
  function customer() {
    // the filling always starts with potato and ends with tok; what goes between changes
    const middle = shuffle<Item>(['Peas', 'Onion', 'Chilli', 'Egg']).slice(0, Math.min(4, 1 + Math.floor(plates / 2)));
    order = ['Potato', ...middle, 'Tok']; done = 0; clean = true; face++; came = clock;
    hide = plates >= 4 ? clock + 1.2 + order.length * 0.42 : 0;
    if (plates === 4) say.textContent = 'From now on they say it once. Remember the order.';
    show();
  }
  function tick(now: number) {
    frame = 0;
    if (!on) return;
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    const was = clock; clock += dt; left -= dt;
    if (due && clock >= due) { due = 0; customer(); }
    if (hide && was <= hide && clock > hide) show();
    const time = $('#fuchka-time'), shown = String(Math.max(0, Math.ceil(left)));
    if (time.textContent !== shown) { time.textContent = shown; time.parentElement!.classList.toggle('late', left <= 10); if (left <= 5 && left > 0) sound.tick(); }
    draw();
    if (left <= 0) return finish();
    frame = requestAnimationFrame(tick);
  }
  function finish() {
    on = false; hide = due = 0;
    const { better, words } = report('fuchka', plates), record = better && plates > 0;
    if (record && !words) sound.win();
    offerCard('fuchka', String(plates), plates === 1 ? 'customer served in a minute' : 'customers served at the stall');
    showBest(); buttons.forEach((b) => { b.disabled = true; });
    say.textContent = `Closing time. You served ${count(plates, 'customer')}.${record ? ' That’s your best yet.' : ''}${words}`;
    go.hidden = false; go.textContent = 'Open again'; go.focus({ preventScroll: true });
  }
  function add(item: Item) {
    if (!on || clock - came < 0.12) return;
    if (order[done] === item) {
      done++; added = clock; sound.pick(done);
      if (done === order.length) {
        plates++; happy = clock; sound.good();
        const r = canvas.getBoundingClientRect(), x = r.left + r.width * 0.65, y = r.top + r.height * 0.45;
        petals(x, y, 16);
        if (clean) { left += 2; word('+2 seconds', x, y - 30, 32); }
        due = clock + 0.42; came = clock + 0.45; }
      show();
    } else if (done < order.length) { left -= 3; clean = false; wrong = clock; sound.bad(); buzz(60); hide = 0; show(); say.textContent = `Not ${item.toLowerCase()} yet. That cost three seconds, so here’s the order again.`; }
  }
  const showBest = () => { const b = best.get('fuchka'); $('#fuchka-best').textContent = b ? `Your best: ${count(b, 'customer')}` : ''; };
  const resume = () => { on = true; paused = false; last = performance.now(); buttons.forEach((b) => { b.disabled = false; }); go.hidden = true; frame ||= requestAnimationFrame(tick); };
  let told = ''; // what the stall was saying before the pause
  /** On a short screen, brings the order and all six fillings into sight. */
  const fit = () => { if ([buttons[5], list].some((e) => e.getBoundingClientRect().bottom > innerHeight)) $('.score.plain').scrollIntoView({ block: 'start' }); };
  go.addEventListener('click', () => {
    if (paused) { say.textContent = told; resume(); return fit(); }
    dropCard('fuchka');
    plates = 0; left = LONG; clock = 0; happy = wrong = -9; face = Math.floor(Math.random() * 6);
    say.textContent = 'Tap the fillings in the order you see.';
    resume(); customer(); buttons[0].focus({ preventScroll: true });
    fit();
  });
  function stop() { if (!on) return; on = false; paused = true; buttons.forEach((b) => { b.disabled = true; }); go.hidden = false; go.textContent = 'Carry on'; told = say.textContent ?? ''; say.textContent = 'Paused.'; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  buttons.forEach((b) => { const item = b.dataset.item as Item; picture(b.querySelector('canvas')!, item); b.addEventListener('click', () => add(item)); });
  addEventListener('keydown', (e) => { const i = Number(e.key) - 1; if (on && !e.ctrlKey && !e.metaKey && !e.altKey && ITEMS[i]) add(ITEMS[i]); });
  showBest(); draw();
  return { stop };
}
