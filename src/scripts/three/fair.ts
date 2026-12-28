// Scroll scene 2: walking sideways past the fair. Words are HTML; each toy stands at its panel's place.
import { THREE, C, makeStage, mesh, group, clamp } from './kit';
import { toys } from './toys';
import { onTick, progress, near } from '../scroll';

export function startFair(track: HTMLElement, rail: HTMLElement, canvas: HTMLCanvasElement) {
  const { renderer, scene, camera, sun, resize } = makeStage(canvas, 24);
  const slots = [...rail.querySelectorAll<HTMLElement>('[data-toy]')];
  const models = toys.map((make) => {
    const g = group(make());
    scene.add(g);
    return g;
  });
  const floor = mesh(new THREE.PlaneGeometry(200, 30), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.22 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  floor.castShadow = false;
  scene.add(floor);
  const s = sun.shadow.camera;
  s.left = -9; s.right = 9; s.top = 6; s.bottom = -4; s.near = 1; s.far = 30;
  s.updateProjectionMatrix();

  let p = progress(track), width = 0, height = 0, travel = 0, first = true, speed = 0;
  let places: { x: number; y: number; size: number }[] = [];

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

  function draw() {
    const shift = p * travel;
    rail.style.transform = `translate3d(${-shift}px,0,0)`;
    const dist = 16, perPx = (2 * dist * Math.tan(THREE.MathUtils.degToRad(12))) / height;
    // the camera looks level and slightly down; the floor line sits at the slots' bottom edge
    const base = places[0]?.y ?? height;
    camera.position.set(0, 2.1, dist);
    camera.rotation.set(0, 0, 0);
    camera.setViewOffset(width, height, 0, 0, width, height);
    const floorY = 2.1 - (base - height / 2) * perPx;
    floor.position.y = floorY;
    models.forEach((m, i) => {
      const at = places[i], x = (at.x - shift - width / 2) * perPx, size = at.size * perPx;
      m.visible = Math.abs(x) < (width / 2) * perPx + size;
      const across = clamp((at.x - shift) / width, -0.4, 1.4) - 0.5;
      m.position.set(x, floorY, 0);
      m.scale.setScalar(size / 2.8);
      m.rotation.set(0.1, across * -1.5, clamp(speed * -0.05, -0.12, 0.12));
    });
    sun.position.set(-4, floorY + 11, 7);
    sun.target.position.set(0, floorY, 0);
    renderer.render(scene, camera);
  }

  onTick((dt) => {
    if (!near(track)) return false;
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) { measure(); first = true; }
    const goal = progress(track), was = p;
    p = Math.abs(goal - p) < 0.00005 ? goal : p + (goal - p) * (1 - Math.exp(-dt * 9));
    speed += (((p - was) / Math.max(dt, 0.001)) * travel * 0.002 - speed) * 0.15;
    if (Math.abs(speed) < 0.002) speed = 0;
    if (first || p !== was || speed) draw();
    first = false;
    return p !== goal || speed !== 0;
  });
  document.fonts.ready.then(() => { width = 0; });
}
