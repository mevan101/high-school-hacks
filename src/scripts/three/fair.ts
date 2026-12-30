// Scroll scene 2: walking sideways past the fair. Words are HTML; each toy stands at its panel's place.
import { THREE, C, makeStage, mesh, group, clamp, hop } from './kit';
import { toys } from './toys';
import { onTick, track as follow, near, topOf, wake } from '../scroll';

export function startFair(track: HTMLElement, rail: HTMLElement, canvas: HTMLCanvasElement) {
  const { renderer, scene, camera, sun, resize, tune, calm } = makeStage(canvas, 24);
  const slots = [...rail.querySelectorAll<HTMLElement>('[data-toy]')];
  const models = toys.map((make) => {
    const toy = make(), g = group(toy.root);
    scene.add(g);
    return Object.assign(g, { play: toy.play });
  });
  const floor = mesh(new THREE.PlaneGeometry(200, 30), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.22 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  floor.castShadow = false;
  scene.add(floor);
  const s = sun.shadow.camera;
  s.left = -9; s.right = 9; s.top = 6; s.bottom = -4; s.near = 1; s.far = 30;
  s.updateProjectionMatrix();

  const at = follow(track);
  let p = at.p, width = 0, height = 0, travel = 0, speed = 0;
  let places: { x: number; y: number; size: number }[] = [];

  // toys that open a page jump when you point at them, and come to the middle when a keyboard reaches their button
  const poked = slots.map(() => -999);
  slots.forEach((slot, i) => {
    const link = slot.parentElement!.querySelector('a');
    if (!link) return;
    link.addEventListener('pointerenter', () => { poked[i] = performance.now(); wake(); });
    link.addEventListener('focus', () => {
      if (!link.matches(':focus-visible') || !places[i]) return;
      poked[i] = performance.now();
      const to = clamp((places[i].x - width / 2) / Math.max(1, travel));
      scrollTo({ top: scrollY + topOf(track) + to * (track.offsetHeight - (track.firstElementChild as HTMLElement).offsetHeight), behavior: 'instant' });
    });
  });

  function measure() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    resize();
    rail.style.transform = '';
    const o = canvas.getBoundingClientRect();
    travel = Math.max(0, rail.scrollWidth - width);
    places = slots.map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - o.left + r.width / 2, y: r.bottom - o.top, size: Math.min(r.width, r.height) };
    });
  }

  function draw(now: number) {
    const shift = p * travel;
    rail.style.transform = `translate3d(${-shift}px,0,0)`;
    const dist = 16, perPx = (2 * dist * Math.tan(THREE.MathUtils.degToRad(12))) / height;
    // the camera looks level and slightly down; one floor for all, above the tallest caption
    const base = Math.min(height, ...places.map((o) => o.y));
    camera.position.set(0, 2.1, dist);
    camera.rotation.set(0, 0, 0);
    camera.setViewOffset(width, height, 0, 0, width, height);
    const floorY = 2.1 - (base - height / 2) * perPx;
    floor.position.y = floorY;
    models.forEach((m, i) => {
      const spot = places[i], x = (spot.x - shift - width / 2) * perPx, size = spot.size * perPx;
      m.visible = Math.abs(x) < (width / 2) * perPx + size;
      const across = clamp((spot.x - shift) / width, -0.4, 1.4) - 0.5;
      if (!m.visible) return;
      m.play(now / 1000, clamp(1.25 - Math.abs(across) * 2.2));
      const j = hop((now - poked[i]) / 700), s = size / 2.95;
      m.position.set(x, floorY + j.y * s * 1.4, 0);
      m.scale.set(s / Math.sqrt(j.squash), s * j.squash, s / Math.sqrt(j.squash));
      m.rotation.set(0.1, across * -1.5, clamp(speed * -0.05, -0.12, 0.12));
    });
    sun.position.set(-4, floorY + 11, 7);
    sun.target.position.set(0, floorY, 0);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }

  onTick((dt, now) => {
    if (!near(track)) return false;
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) { measure(); }
    const was = p;
    p = at.p;
    speed += (((p - was) / dt) * travel * 0.002 - speed) * 0.15;
    if (Math.abs(speed) < 0.002) speed = 0;
    const busy = p !== was || p !== at.goal || speed !== 0 || poked.some((t) => now - t < 700);
    if (busy) tune(dt);
    draw(now);
    return busy || (calm() ? false : 'idle');
  });
  document.fonts.ready.then(() => { width = 0; });
}
