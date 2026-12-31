// The way home: at the end of the page the rickshaw rides in along the top of the footer, painted the way the visitor
// left it in the sticker maker. People on the roadside turn to watch and jump as it passes.
import { THREE, C, SKIN, HAIR, makeStage, mesh, box, person, group, hop, clamp, ease, type Hair } from './kit';
import { rickshaw, DESIGNS } from './rickshaw';
import { onTick, near, wake, crossing } from '../scroll';

// x, depth, height, clothes, hair, hair colour, skin
const ROADSIDE: [number, number, number, string, Hair, string, string][] = [
  [-4.5, -1.0, 0.86, C.pink, 'scarf', C.green, SKIN[1]], [-3.75, -0.85, 0.62, C.yolk, 'short', HAIR[0], SKIN[0]], [-2.95, -1.05, 0.8, C.teal, 'cap', C.red, SKIN[2]],
  [-1.7, -0.9, 0.66, C.red, 'bun', HAIR[1], SKIN[3]], [-0.95, -1.05, 0.88, C.white, 'bob', HAIR[2], SKIN[1]], [0.3, -0.9, 0.7, C.orange, 'short', HAIR[1], SKIN[2]],
  [1.1, -1.05, 0.84, C.yolk, 'scarf', C.pink, SKIN[0]], [2.4, -0.9, 0.64, C.green, 'bun', HAIR[0], SKIN[1]], [3.15, -1.05, 0.88, C.red, 'short', HAIR[2], SKIN[2]], [4.4, -0.95, 0.72, C.pink, 'bob', HAIR[1], SKIN[0]],
];
const LENGTH = 1.35; // how much bigger than its own size the rickshaw is drawn

export function startLast(canvas: HTMLCanvasElement, name: string, scheme: number) {
  const { renderer, scene, camera, sun, resize, tune, calm } = makeStage(canvas, 18);
  const model = rickshaw(name, DESIGNS[scheme], false);
  model.root.scale.setScalar(LENGTH);
  // the road is the footer's own colour, so the page's last edge is the thing it rides on
  const road = mesh(new THREE.BoxGeometry(60, 1, 4), new THREE.MeshBasicMaterial({ color: C.ink }), [0, -0.5, 0.55]);
  const line = new THREE.InstancedMesh(box(0.5, 0.012, 0.07, C.white).geometry, new THREE.MeshBasicMaterial({ color: C.white }), 24);
  const m = new THREE.Matrix4();
  for (let i = 0; i < line.count; i++) line.setMatrixAt(i, m.makeTranslation((i - 11.5) * 1.1, 0.004, 0.92));
  line.frustumCulled = false;
  scene.add(model.root, road, line);
  const people = ROADSIDE.map(([x, z, size, color, hair, hairColor, skin]) => {
    const p = person(color, hair, hairColor, skin), stand = group(p.root);
    stand.position.set(x, 0, z);
    scene.add(stand);
    return { ...p, stand, x, size, yaw: 0, jumped: -9 };
  });
  road.castShadow = road.receiveShadow = false;
  sun.position.set(-3, 7, 6);
  const s = sun.shadow.camera;
  s.left = -6; s.right = 6; s.top = 3; s.bottom = -2; s.near = 1; s.far = 18;
  s.updateProjectionMatrix();

  let width = 0, height = 0, half = 5, x = NaN, was = 0;
  const fit = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    resize();
    // keep the hood in frame and let the width show more or less of the roadside
    const dist = 2.5 / (2 * Math.tan(THREE.MathUtils.degToRad(9)));
    half = (2.5 * camera.aspect) / 2;
    camera.position.set(0, 2.1, dist);
    camera.lookAt(0, 0.92, 0);
  };

  onTick((dt, now) => {
    if (!near(canvas)) return false;
    const fresh = canvas.clientWidth !== width || canvas.clientHeight !== height;
    if (fresh) fit();
    if (!width) return false;
    const t = now / 1000, start = -half - 1.6, end = Math.min(half * 0.42, half - 1.55, 1.75), goal = start + (end - start) * ease(clamp((crossing(canvas) - 0.16) / 0.42));
    if (Number.isNaN(x)) x = was = goal;
    x += (goal - x) * (1 - Math.exp(-dt * 5));
    const riding = Math.abs(goal - x) > 0.004;
    model.root.position.set(x, Math.abs(Math.sin(x * 6)) * 0.012, 0.28);
    model.roll(x / LENGTH);
    model.sway(t, clamp((goal - x) * 0.4, -0.35, 0.35));
    let lively = riding;
    people.forEach((p, i) => {
      if (Math.sign(x - p.x) !== Math.sign(was - p.x)) p.jumped = t;
      const j = hop((t - p.jumped) / 0.75), look = clamp((x - p.x) * 0.45, -0.95, 0.95);
      p.yaw += (look - p.yaw) * (1 - Math.exp(-dt * 6));
      if (Math.abs(look - p.yaw) > 0.01 || t < p.jumped + 0.8) lively = true;
      p.blink(t);
      p.stand.rotation.set(0, -Math.PI / 2 + p.yaw, Math.sin(t * 1.3 + i * 2.1) * 0.025);
      p.stand.position.y = j.y * p.size;
      const wide = p.size / Math.sqrt(j.squash);
      p.stand.scale.set(wide, p.size * j.squash, wide);
    });
    was = x;
    if (lively) tune(dt);
    renderer.shadowMap.needsUpdate = lively || fresh;
    renderer.render(scene, camera);
    canvas.classList.add('ready');
    return lively || (calm() ? false : 'idle');
  });

  return { paint(next: string, s: number) { model.repaint(next, DESIGNS[s]); wake(); } };
}
