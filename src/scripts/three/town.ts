// The little town for "Drive the rickshaw": road tiles, painted houses, students waiting, and a school with a flag.
import { THREE, C, SKIN, HAIR, makeStage, mesh, box, cyl, ball, tube, group, person, bake, hop, ease, art, clamp, type Hair } from './kit';
import { rickshaw, DESIGNS } from './rickshaw';
import type { Level } from '../../data/levels';

const LOOKS: [string, Hair, string, string][] = [[C.pink, 'scarf', C.yolk, SKIN[1]], [C.yolk, 'short', HAIR[0], SKIN[2]], [C.white, 'bun', HAIR[1], SKIN[0]]];
const HALF = Math.PI / 2;

function house(i: number) {
  const wall = [C.pink, C.yolk, C.teal, C.orange, C.white][i % 5], roof = [C.red, C.green, C.red, C.white, C.pink][i % 5], g = group(box(0.7, 0.42 + (i % 3) * 0.16, 0.66, wall, [0, 0.21 + (i % 3) * 0.08, 0], undefined, 0.05));
  const top = 0.42 + (i % 3) * 0.16;
  if (i % 2) { const r = mesh(new THREE.CylinderGeometry(0.02, 0.58, 0.3, 4), roof, [0, top + 0.14, 0], [0, Math.PI / 4, 0]); g.add(r); } else g.add(box(0.78, 0.07, 0.74, roof, [0, top + 0.02, 0], undefined, 0.02), box(0.2, 0.16, 0.2, C.sky, [0.16, top + 0.12, -0.12], undefined, 0.03));
  g.add(box(0.16, 0.24, 0.03, C.ink, [0, 0.13, 0.33], undefined, 0.01));
  for (const x of [-0.23, 0.23]) g.add(box(0.12, 0.12, 0.03, C.sky, [x, 0.27, 0.33], undefined, 0.01));
  return bake(g);
}
const tree = (k: number) => bake(group(cyl(0.05, 0.07, 0.4, '#8a5a34', [0, 0.2, 0]), ball(0.28 * k, '#0f7a4f', [0, 0.52, 0]), ball(0.19 * k, C.green, [0.16, 0.42, 0.08])));
function school() {
  const sign = art(512, 128, (c) => { c.fillStyle = C.yolk; c.fillRect(0, 0, 512, 128); c.fillStyle = C.ink; c.font = '800 96px "Anek Bangla Variable", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('স্কুল', 256, 72); });
  const g = group(box(0.92, 0.5, 0.3, C.red, [0, 0.25, -0.3], undefined, 0.03), box(1, 0.06, 0.38, C.white, [0, 0.52, -0.3], undefined, 0.02), mesh(new THREE.PlaneGeometry(0.62, 0.155), sign, [0, 0.67, -0.14]), box(0.66, 0.2, 0.05, C.white, [0, 0.67, -0.175], undefined, 0.02));
  for (let i = 0; i < 4; i++) g.add(box(0.12, 0.2, 0.03, C.sky, [-0.33 + i * 0.22, 0.3, -0.145], undefined, 0.02));
  g.add(tube([0.4, 0.5, -0.4], [0.4, 1.25, -0.4], 0.015, C.white), box(0.3, 0.18, 0.012, C.green, [0.56, 1.13, -0.4], undefined, 0.004), cyl(0.055, 0.055, 0.016, C.red, [0.55, 1.13, -0.4], [HALF, 0, 0]));
  return bake(g);
}

export function startTown(canvas: HTMLCanvasElement, design: number) {
  const { renderer, scene, camera, sun, resize } = makeStage(canvas, 28), rick = rickshaw('ঢাকা', DESIGNS[design], false);
  rick.root.scale.setScalar(0.52);
  const car = group(rick.root), houses = [0, 1, 2, 3, 4, 5].map(house), trees = [0.9, 1.1].map(tree), end = school();
  rick.root.position.x = -0.05;
  scene.add(car);
  let town = new THREE.Group(), grid: string[] = [], x = 0, y = 0, dir = 0, yaw = 0, odo = 0, kids: { g: THREE.Object3D; x: number; y: number; got: boolean }[] = [], token = 0;
  scene.add(town);
  const spot = (i: number, j: number): [number, number, number] => [i - (grid[0].length - 1) / 2, 0, j - (grid.length - 1) / 2];
  const open = (i: number, j: number) => !!grid[j]?.[i] && grid[j][i] !== '#';

  function frameUp() {
    resize();
    const w = Math.max(3.4, grid[0]?.length ?? 4) + 0.9, h = Math.max(2.4, grid.length) + 1, a = 0.92, tan = Math.tan(THREE.MathUtils.degToRad(14));
    const far = Math.max((h * Math.sin(a) + 1.1) / 2 / tan, w / 2 / tan / camera.aspect) + h * 0.24;
    camera.position.set(0, Math.sin(a) * far, Math.cos(a) * far); camera.lookAt(0, 0.12, 0);
  }
  function draw() { renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); }
  function pose() { const [px, , pz] = spot(x, y); car.position.set(px, 0.05, pz); car.rotation.set(0, yaw, 0); }
  /** Runs `each` with 0 to 1 over a time, unless a new level or a reset gets there first. */
  function play(ms: number, each: (k: number) => void) {
    const mine = token, from = performance.now();
    return new Promise<boolean>((done) => {
      const step = (now: number) => {
        if (mine !== token) return done(false);
        const k = clamp((now - from) / ms);
        each(k); rick.sway(now / 1000, 0.08); draw();
        if (k < 1) requestAnimationFrame(step); else done(true);
      };
      requestAnimationFrame(step);
    });
  }
  function reset() {
    token++;
    grid.forEach((row, j) => { const i = row.indexOf('>'); if (i >= 0) { x = i; y = j; } });
    dir = 0; yaw = 0; pose();
    for (const k of kids) { k.got = false; k.g.visible = true; k.g.scale.setScalar(0.5); const [a, , b] = spot(k.x, k.y); k.g.position.set(a, 0.05, b); }
    draw();
  }
  new ResizeObserver(() => { if (canvas.clientWidth && grid.length) { frameUp(); draw(); } }).observe(canvas);

  return {
    load(level: Level) {
      grid = level.grid; scene.remove(town);
      town.traverse((o) => { if (o instanceof THREE.Mesh && o.userData.own) o.geometry.dispose(); });
      town = new THREE.Group(); scene.add(town);
      const w = grid[0].length, h = grid.length, own = (m: THREE.Mesh) => { m.userData.own = true; return m; };
      town.add(own(box(w + 0.5, 0.3, h + 0.5, '#57b27f', [0, -0.15, 0], undefined, 0.12)), own(box(w + 0.62, 0.16, h + 0.62, C.white, [0, -0.3, 0], undefined, 0.07)));
      kids.forEach((k) => scene.remove(k.g)); kids = [];
      grid.forEach((row, j) => [...row].forEach((ch, i) => {
        const [px, , pz] = spot(i, j);
        if (ch === '#') { const n = (i * 7 + j * 5) % 8, m = (n > 5 ? trees[n - 6] : houses[n]).clone(); m.position.set(px, 0, pz); town.add(m); return; }
        town.add(own(box(0.96, 0.06, 0.96, ch === 'H' ? C.yolk : '#2a4347', [px, 0.02, pz], undefined, 0.05)));
        if (ch === 'H') { const m = end.clone(); m.position.set(px, 0.05, pz); town.add(m); return; }
        if (open(i + 1, j)) town.add(own(box(0.24, 0.012, 0.05, C.white, [px + 0.5, 0.052, pz], undefined, 0.004)));
        if (open(i, j + 1)) town.add(own(box(0.05, 0.012, 0.24, C.white, [px, 0.052, pz + 0.5], undefined, 0.004)));
        if (ch === 's') { const l = LOOKS[kids.length % 3], g = group(person(...l).root); g.rotation.y = -HALF; scene.add(g); kids.push({ g, x: i, y: j, got: false }); }
      }));
      const r = Math.max(w, h) / 2 + 1.4, s = sun.shadow.camera;
      s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = 26; s.updateProjectionMatrix();
      sun.position.set(-4, 9, 5);
      frameUp(); reset();
    },
    reset,
    /** One step. Says what happened, so the page can tell the player. */
    async go(step: 'F' | 'L' | 'R'): Promise<'ok' | 'student' | 'school' | 'waiting' | 'blocked' | 'stopped'> {
      const from = yaw;
      if (step !== 'F') {
        dir = (dir + (step === 'R' ? 1 : 3)) % 4;
        const to = from + (step === 'R' ? -HALF : HALF);
        if (!(await play(300, (k) => { yaw = from + (to - from) * ease(k); pose(); rick.roll(odo + k * 0.3); }))) return 'stopped';
        odo += 0.3;
        return 'ok';
      }
      const nx = x + [1, 0, -1, 0][dir], ny = y + [0, 1, 0, -1][dir], ox = x, oy = y;
      if (!open(nx, ny)) {
        const done = await play(420, (k) => { const b = Math.sin(k * Math.PI) * 0.2; x = ox + (nx - ox) * b; y = oy + (ny - oy) * b; pose(); car.rotation.z = Math.sin(k * Math.PI * 3) * 0.05; });
        x = ox; y = oy; if (done) { pose(); draw(); }
        return done ? 'blocked' : 'stopped';
      }
      const kid = kids.find((k) => !k.got && k.x === nx && k.y === ny);
      const done = await play(400, (k) => {
        x = ox + (nx - ox) * k; y = oy + (ny - oy) * k; pose(); rick.roll(odo + k / 0.52);
        if (kid) { const u = clamp((k - 0.35) / 0.65), at = car.position; const [a, , b] = spot(kid.x, kid.y); kid.g.position.set(a + (at.x - a) * u, 0.05 + Math.sin(u * Math.PI) * 0.75, b + (at.z - b) * u); kid.g.scale.setScalar(0.5 * (1 - u * 0.75)); }
      });
      if (!done) return 'stopped';
      x = nx; y = ny; odo += 1 / 0.52;
      if (kid) { kid.got = true; kid.g.visible = false; draw(); return 'student'; }
      return grid[ny][nx] === 'H' ? (kids.every((k) => k.got) ? 'school' : 'waiting') : 'ok';
    },
    async cheer() { await play(1300, (k) => { car.position.y = 0.05 + hop((k * 2) % 1).y * 0.6; }); pose(); draw(); },
    dress(i: number) { rick.repaint('ঢাকা', DESIGNS[i]); draw(); },
  };
}
