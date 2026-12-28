const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];

/* Menu */
const menuBtn = $<HTMLButtonElement>('#menu-btn');
const setMenu = (open: boolean) => menuBtn.setAttribute('aria-expanded', String(open));
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
$('#menu').addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuBtn.focus();
  }
});

/* Division switcher */
const tabs = $$<HTMLButtonElement>('[role=tab]');
function selectTab(tab: HTMLButtonElement) {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $(`#${t.dataset.division}`).hidden = !on;
  }
  $('#divisions').dataset.active = tab.dataset.division;
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

/* Map and district sticker */
interface District { name: string; bn: string; box: [number, number, number, number] }
const districts: District[] = JSON.parse($('#district-data').textContent!);
const shapes = $$<SVGPathElement>('#map-districts path');
const tag = $('#map-tag');
const select = $<HTMLSelectElement>('#district');
const canvas = $<HTMLCanvasElement>('#sticker-canvas');
const ink = '#17120f', paper = '#fffdf6';

function showTag(i: number) {
  const name = document.createElement('b');
  name.textContent = districts[i].name;
  const bn = document.createElement('span');
  bn.lang = 'bn';
  bn.textContent = districts[i].bn;
  tag.replaceChildren(name, bn);
}

function fitText(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, px: number, max: number) {
  ctx.font = font(px);
  const w = ctx.measureText(text).width;
  if (w > max) ctx.font = font(Math.floor((px * max) / w));
}

function drawSticker() {
  const i = Number(select.value);
  const d = districts[i];
  const colour = $<HTMLInputElement>('[name=colour]:checked').value;
  const light = colour === '#ffc21a';
  const ctx = canvas.getContext('2d')!;
  ctx.reset();
  ctx.lineJoin = 'round';
  ctx.textAlign = 'center';

  // die-cut paper edge, then the enamel panel
  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.roundRect(10, 10, 1060, 1060, 70);
  ctx.fill();
  ctx.fillStyle = colour;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.roundRect(46, 46, 988, 988, 44);
  ctx.fill();
  ctx.stroke();

  // district shape, scaled to fit
  const [x0, y0, x1, y1] = d.box;
  const k = Math.min(820 / (x1 - x0), 520 / (y1 - y0));
  const path = new Path2D(shapes[i].getAttribute('d')!);
  const place = (dx: number, dy: number) => {
    ctx.setTransform(k, 0, 0, k, 540 - (k * (x0 + x1)) / 2 + dx, 440 - (k * (y0 + y1)) / 2 + dy);
  };
  place(16, 18);
  ctx.fillStyle = ink;
  ctx.fill(path);
  place(0, 0);
  ctx.fillStyle = light ? '#e3246b' : '#ffc21a';
  ctx.fill(path);
  ctx.lineWidth = 9 / k;
  ctx.stroke(path);
  ctx.resetTransform();

  ctx.fillStyle = light ? ink : paper;
  fitText(ctx, d.bn, (px) => `800 ${px}px "Anek Bangla Variable"`, 84, 860);
  ctx.fillText(d.bn, 540, 132 + 20);
  fitText(ctx, d.name, (px) => `${px}px "Bowlby One"`, 128, 900);
  ctx.fillText(d.name, 540, 872);
  ctx.font = '700 40px "Courier Prime"';
  ctx.fillText('High School Hacks 2027', 540, 960);
  canvas.setAttribute('aria-label', `Sticker preview for ${d.name}`);
}

function choose(i: number) {
  select.value = String(i);
  shapes.forEach((s, n) => {
    s.classList.toggle('chosen', n === i);
    s.setAttribute('aria-pressed', String(n === i));
    s.tabIndex = n === i ? 0 : -1;
  });
  showTag(i);
  drawSticker();
}
shapes.forEach((s, i) => {
  s.addEventListener('pointerenter', () => showTag(i));
  s.addEventListener('focus', () => showTag(i));
  s.addEventListener('click', () => choose(i));
  s.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      const next = shapes[(i + step + shapes.length) % shapes.length];
      next.focus();
      choose(Number(next.dataset.i));
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    choose(i);
  });
});
select.addEventListener('change', () => choose(Number(select.value)));
$$('[name=colour]').forEach((r) => r.addEventListener('change', drawSticker));

Promise.all([
  document.fonts.load('128px "Bowlby One"', 'Dhaka'),
  document.fonts.load('800 84px "Anek Bangla Variable"', 'ঢাকা'),
  document.fonts.load('700 40px "Courier Prime"', 'High'),
]).then(drawSticker, drawSticker);

$('#download').addEventListener('click', () => {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const name = districts[Number(select.value)].name;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `high-school-hacks-${name.toLowerCase().replace(/[^a-z]+/g, '-')}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    $('#sticker-status').textContent = `${name} sticker downloaded.`;
  });
});

/* Loose stickers: drag, or focus and use arrow keys. They can't leave the section. */
const festival = $('#festival');
$$<HTMLButtonElement>('.loose').forEach((el) => {
  let x = 0, y = 0;
  const move = (nx: number, ny: number) => {
    const area = festival.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
    x += clamp(nx - x, area.left - r.left, area.right - r.right);
    y += clamp(ny - y, area.top - r.top, area.bottom - r.bottom);
    el.style.translate = `${x}px ${y}px`;
  };
  el.addEventListener('pointerdown', (e) => {
    const sx = e.clientX - x, sy = e.clientY - y;
    el.setPointerCapture(e.pointerId);
    el.classList.add('held');
    const drag = (m: PointerEvent) => move(m.clientX - sx, m.clientY - sy);
    const drop = () => {
      el.classList.remove('held');
      el.removeEventListener('pointermove', drag);
      el.removeEventListener('pointerup', drop);
      el.removeEventListener('pointercancel', drop);
    };
    el.addEventListener('pointermove', drag);
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
  });
  el.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (!step) return;
    e.preventDefault();
    move(x + step[0], y + step[1]);
  });
});
