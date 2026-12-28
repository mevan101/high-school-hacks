// The student crew as peg people. They look at the pointer, blink, and jump when it passes or when they are tapped.
import { THREE, C, SKIN, HAIR, makeStage, mesh, group, box, ring, cyl, tube, person, hop, steel, type Hair } from './kit';
import { onTick, near, wake } from '../scroll';

const glasses = () => [...[-0.082, 0.082].map((z) => ring(0.062, 0.011, C.ink, [0.215, 0.825, z], [0, Math.PI / 2, 0])), tube([0.225, 0.83, -0.022], [0.225, 0.83, 0.022], 0.009, C.ink)];
const laptop = () => [box(0.17, 0.02, 0.27, C.white, [0.29, 0.4, 0], undefined, 0.01), box(0.02, 0.19, 0.27, C.white, [0.385, 0.49, 0], [0, 0, -0.25], 0.01), tube([0.13, 0.36, -0.1], [0.27, 0.385, -0.08], 0.022, C.teal), tube([0.13, 0.36, 0.1], [0.27, 0.385, 0.08], 0.022, C.teal)];
const chair = () => [
  ...[-0.27, 0.27].flatMap((z) => [ring(0.27, 0.026, C.ink, [-0.03, 0.06, z]), ring(0.2, 0.01, steel, [-0.03, 0.06, z]), cyl(0.05, 0.05, 0.05, C.yolk, [-0.03, 0.06, z], [Math.PI / 2, 0, 0]), ring(0.075, 0.022, C.ink, [0.27, -0.13, z * 0.8]), tube([0.27, -0.13, z * 0.8], [0.2, 0.1, z * 0.8], 0.016, steel)]),
  box(0.5, 0.05, 0.46, C.red, [0.02, 0.1, 0]), box(0.05, 0.42, 0.46, C.red, [-0.25, 0.33, 0]), box(0.16, 0.03, 0.34, steel, [0.36, -0.08, 0]),
];

// x, depth, height, clothes, hair, hair colour, skin, extras, how far the feet sit off the floor
const CREW: [number, number, number, string, Hair, string, string, THREE.Object3D[], number][] = [
  [-4.3, 0, 1.55, C.teal, 'short', HAIR[0], SKIN[2], [], 0],
  [-3.45, 0.35, 1.2, C.yolk, 'scarf', C.pink, SKIN[0], [], 0],
  [-2.65, -0.2, 1.7, C.red, 'cap', C.teal, SKIN[1], [], 0],
  [-1.8, 0.3, 1.35, C.pink, 'bun', HAIR[1], SKIN[3], glasses(), 0],
  [-0.92, -0.05, 1.6, C.orange, 'short', HAIR[2], SKIN[1], laptop(), 0],
  [0.05, 0.4, 1.3, C.green, 'short', HAIR[0], SKIN[0], chair(), 0.21],
  [1.02, -0.1, 1.72, C.yolk, 'scarf', C.green, SKIN[2], [], 0],
  [1.85, 0.3, 1.42, C.teal, 'short', HAIR[1], SKIN[0], glasses(), 0],
  [2.6, 0.4, 1.15, C.white, 'bob', HAIR[2], SKIN[1], [], 0],
  [3.4, -0.1, 1.6, C.white, 'bun', HAIR[0], SKIN[2], [], 0],
  [4.3, 0.1, 1.45, C.pink, 'bob', HAIR[1], SKIN[1], [], 0],
];
const WIDE = 10.2, FEW = 5.6; // world units across: everyone on a wide screen, the middle six on a phone

export function startCrew(canvas: HTMLCanvasElement) {
  const { renderer, scene, camera, sun, resize, tune, calm } = makeStage(canvas, 20);
  const floor = mesh(new THREE.PlaneGeometry(40, 12), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.24 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  floor.castShadow = false;
  scene.add(floor);
  const crew = CREW.map(([x, z, size, color, hair, hairColor, skin, extras, up]) => {
    const p = person(color, hair, hairColor, skin, ...extras), stand = group(p.root), rolls = up > 0;
    p.root.position.y = up;
    stand.position.set(x, 0, z);
    scene.add(stand);
    return { ...p, stand, x, size, rolls, yaw: 0, jumped: -9 };
  });
  sun.position.set(-3, 8, 6);
  const s = sun.shadow.camera;
  s.left = -7; s.right = 7; s.top = 4; s.bottom = -3; s.near = 1; s.far = 20;
  s.updateProjectionMatrix();

  let width = 0, height = 0, across = WIDE, pointer: number | null = null, passed = -1, greeted = false;
  const fit = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    resize();
    across = width < 700 ? FEW : WIDE;
    const dist = across / (2 * Math.tan(THREE.MathUtils.degToRad(10)) * camera.aspect);
    camera.position.set(0, 1.5, dist);
    camera.lookAt(0, 0.98, 0);
  };
  const jump = (i: number, now: number) => { if (crew[i] && now - crew[i].jumped > 0.8) crew[i].jumped = now; };
  const under = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width - 0.5) * across;
    const i = crew.reduce((best, c, n) => (Math.abs(c.x - x) < Math.abs(crew[best].x - x) ? n : best), 0);
    return { x, i };
  };
  canvas.addEventListener('pointermove', (e) => {
    const { x, i } = under(e);
    pointer = x;
    if (i !== passed && e.pointerType === 'mouse') jump(i, performance.now() / 1000);
    passed = i;
    wake();
  });
  canvas.addEventListener('pointerdown', (e) => { jump(under(e).i, performance.now() / 1000); wake(); });
  for (const end of ['pointerleave', 'pointercancel']) canvas.addEventListener(end, () => { pointer = null; passed = -1; });

  onTick((dt, now) => {
    if (!near(canvas)) return false;
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) fit();
    if (!width) return false;
    const t = now / 1000;
    // one hello when they first come fully into view, running left to right
    if (!greeted && canvas.getBoundingClientRect().bottom < innerHeight + height * 0.3) {
      greeted = true;
      crew.forEach((c, i) => { c.jumped = t + 0.15 + i * 0.09; });
    }
    let lively = false;
    crew.forEach((c, i) => {
      const j = hop((t - c.jumped) / 0.75), looking = pointer === null ? Math.sin(t * 0.5 + i * 1.9) * 0.3 : Math.max(-0.9, Math.min(0.9, (pointer - c.x) * 0.4));
      c.yaw += (looking - c.yaw) * (1 - Math.exp(-dt * 6));
      if (pointer !== null && Math.abs(looking - c.yaw) > 0.004) lively = true;
      c.blink(t);
      // a wheelchair user spins on the spot instead of jumping
      const spin = c.rolls ? Math.max(0, Math.min(1, (t - c.jumped) / 0.9)) : 0, turn = spin * spin * (3 - 2 * spin) * Math.PI * 2;
      c.stand.rotation.set(0, -Math.PI / 2 + c.yaw + (c.rolls ? turn : 0), c.rolls ? 0 : Math.sin(t * 1.3 + i * 2.1) * 0.025);
      c.stand.position.y = c.rolls ? 0 : j.y * c.size;
      const wide = c.rolls ? c.size : c.size / Math.sqrt(j.squash);
      c.stand.scale.set(wide, c.rolls ? c.size : c.size * j.squash, wide);
      if (t < c.jumped + 0.95) lively = true;
    });
    if (lively) tune(dt);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    canvas.classList.add('ready');
    return lively || (calm() ? false : 'idle');
  });
}
