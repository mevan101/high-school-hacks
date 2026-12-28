// One toy per festival event. Each stands on y = 0 and is roughly 2 units tall.
import { THREE, C, steel, mesh, box, cyl, ball, ring, tube, group, person, hop, SKIN, HAIR, art, bake, flower } from './kit';

/** play(t, k): t is seconds, k is 1 when the toy stands centre stage and 0 at the edges. */
export interface Toy { root: THREE.Object3D; play(t: number, k: number): void }

const HALF = Math.PI / 2;
const text = (c: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string) => {
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `800 ${size}px "Anek Bangla Variable", "Anek Latin Variable", sans-serif`;
  c.fillText(t, x, y);
};

function demoTable(): Toy {
  const screen = art(512, 340, (c) => {
    c.fillStyle = C.sky; c.fillRect(0, 0, 512, 340);
    c.fillStyle = C.green; c.fillRect(0, 250, 512, 90);
    c.fillStyle = C.red; c.fillRect(90, 190, 62, 60);
    c.fillStyle = C.yolk; for (const x of [230, 300, 370]) { c.beginPath(); c.arc(x, 150, 20, 0, 7); c.fill(); }
    c.fillStyle = C.ink; c.fillRect(420, 170, 34, 80);
  });
  const g = group(
    box(2.3, 0.12, 1.05, C.yolk, [0, 0.86, 0]), box(2.2, 0.5, 0.05, C.red, [0, 0.58, 0.48]),
    ...[-1, 1].flatMap((x) => [-0.4, 0.4].map((z) => cyl(0.05, 0.05, 0.84, C.white, [x, 0.42, z]))),
    box(0.95, 0.05, 0.62, C.white, [-0.28, 0.95, 0.08]), box(0.84, 0.012, 0.36, C.ink, [-0.28, 0.978, 0.0]),
    box(0.95, 0.66, 0.05, C.white, [-0.28, 1.3, -0.3], [-0.2, 0, 0]), mesh(new THREE.PlaneGeometry(0.86, 0.57), screen, [-0.28, 1.302, -0.27], [-0.2, 0, 0]),
    cyl(0.12, 0.1, 0.2, C.pink, [0.72, 1.02, 0.18]),
  );
  for (let i = 0; i < 7; i++) g.add(mesh(new THREE.CircleGeometry(0.155, 20, Math.PI, Math.PI), new THREE.MeshPhysicalMaterial({ color: i % 2 ? C.white : C.pink, side: THREE.DoubleSide, roughness: 0.5 }), [-0.95 + i * 0.317, 0.84, 0.512]));
  const host = person(C.teal, 'bob', HAIR[0], SKIN[1]), guest = person(C.red, 'bun', HAIR[1], SKIN[0]);
  host.root.position.set(0.85, 0, -0.75);
  guest.root.position.set(-1.25, 0, 0.75);
  return {
    root: group(bake(g), host.root, guest.root),
    play: (t, k) => {
      host.blink(t); guest.blink(t);
      // the host looks from the visitor to the screen and back; the guest leans in, then jumps for joy
      host.root.rotation.set(0, -HALF * 1.1 - Math.max(0, Math.sin(t * 1.1)) * 0.9 * k, 0);
      host.root.scale.setScalar(1.75);
      const j = hop(((t % 3.2) / 0.8) * (k > 0.05 ? 1 : 0));
      guest.root.position.y = j.y * 1.2 * k;
      guest.root.scale.set(1.2 / Math.sqrt(j.squash), 1.2 * j.squash, 1.2 / Math.sqrt(j.squash));
      guest.root.rotation.set(0, 0.5, -0.09 * k * (0.5 + 0.5 * Math.sin(t * 1.1)));
    },
  };
}

function robot(): Toy {
  const g = group(
    box(1.05, 0.9, 0.8, C.teal, [0, 0.86, 0], undefined, 0.16), box(0.6, 0.38, 0.05, C.white, [0, 0.9, 0.4], undefined, 0.05),
    cyl(0.16, 0.16, 0.16, steel, [0, 1.35, 0]),
    tube([-0.62, 1.12, 0], [-0.86, 0.78, 0.24], 0.07, steel), ring(0.13, 0.05, C.red, [-0.9, 0.68, 0.3], [0, -0.7, 0], Math.PI * 1.5),
    ...[-1, 1].flatMap((s) => [
      ball(0.15, C.red, [s * 0.6, 1.14, 0]),
      cyl(0.27, 0.27, 0.24, C.ink, [s * 0.46, 0.27, 0], [0, 0, HALF]), cyl(0.12, 0.12, 0.26, C.yolk, [s * 0.46, 0.27, 0], [0, 0, HALF]),
    ]),
  );
  const head = bake(group(
    box(1.2, 0.78, 0.86, C.yolk, [0, 0.38, 0], undefined, 0.2), box(0.94, 0.46, 0.06, C.ink, [0, 0.38, 0.42], undefined, 0.12),
    tube([0, 0.75, 0], [0, 1.04, 0], 0.025, steel), ball(0.09, C.pink, [0, 1.08, 0]),
    ...[-1, 1].map((s) => cyl(0.13, 0.13, 0.1, C.red, [s * 0.64, 0.38, 0], [0, 0, HALF])),
  ));
  head.position.y = 1.4;
  const glow = new THREE.MeshBasicMaterial({ color: C.sky }), eyes = group(...[-1, 1].map((s) => mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 24, Math.PI), glow, [s * 0.22, 0, 0])));
  eyes.position.set(0, 0.34, 0.46);
  head.add(eyes);
  [C.pink, C.yolk, C.green].forEach((c, i) => g.add(cyl(0.055, 0.055, 0.05, c, [-0.17 + i * 0.17, 0.9, 0.44], [HALF, 0, 0])));
  const arm = new THREE.Group();
  arm.position.set(0.6, 1.14, 0);
  arm.add(bake(group(tube([0, 0, 0], [0.34, 0.36, 0.1], 0.07, steel), ring(0.13, 0.05, C.red, [0.4, 0.45, 0.12], [0, 0.3, 2.2], Math.PI * 1.5))));
  return { root: group(bake(g), head, arm), play: (t, k) => { head.rotation.set(0, Math.sin(t * 0.9) * 0.28 * k, Math.sin(t * 1.8) * 0.07 * k); eyes.scale.y = t % 3.7 < 0.13 ? 0.12 : 1; arm.rotation.z = -1.35 + k * (1.35 + Math.sin(t * 7) * 0.32); } };
}

function stopwatch(): Toy {
  const face = art(700, 700, (c) => {
    c.fillStyle = C.white; c.fillRect(0, 0, 700, 700);
    c.translate(350, 350);
    c.fillStyle = C.pink; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 250, -HALF, 0.5); c.fill();
    c.fillStyle = C.ink;
    for (let i = 0; i < 60; i++) { c.save(); c.rotate((i / 60) * Math.PI * 2); c.fillRect(-4, -318, i % 5 ? 6 : 14, i % 5 ? 24 : 50); c.restore(); }
  });
  const hand = new THREE.Group();
  hand.position.set(0, 1.02, 0.23);
  hand.add(box(0.06, 0.74, 0.035, C.ink, [0, 0.28, 0], undefined, 0.015));
  const body = bake(group(
    cyl(0.98, 0.98, 0.36, C.red, [0, 1.02, 0], [HALF, 0, 0], 64), ring(0.95, 0.09, C.yolk, [0, 1.02, 0.17]), mesh(new THREE.CircleGeometry(0.89, 64), face, [0, 1.02, 0.187]),
    cyl(0.14, 0.14, 0.24, steel, [0, 2.08, 0]), cyl(0.23, 0.23, 0.17, C.yolk, [0, 2.25, 0]), box(0.2, 0.26, 0.17, C.teal, [0.77, 1.84, 0], [0, 0, -0.78]),
    cyl(0.09, 0.09, 0.08, C.ink, [0, 1.02, 0.23], [HALF, 0, 0]),
  ));
  return { root: group(body, hand), play: (t) => { hand.rotation.z = -Math.floor(t * 4) * (Math.PI / 30) * 2; } };
}

function arcade(): Toy {
  const side = new THREE.Shape([[-0.6, 0], [0.55, 0], [0.55, 0.86], [0.72, 1.0], [0.72, 1.12], [0.2, 1.3], [0.02, 1.98], [0.28, 2.08], [0.28, 2.42], [-0.6, 2.42]].map(([x, y]) => new THREE.Vector2(x, y)));
  const panel = (x: number) => mesh(new THREE.ExtrudeGeometry(side, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), C.pink, [x, 0, 0], [0, -HALF, 0]);
  const screen = art(512, 440, (c) => {
    c.fillStyle = C.ink; c.fillRect(0, 0, 512, 440);
    const map = ['..#..#..', '.######.', '##.##.##', '########', '#.####.#', '..#..#..'];
    c.fillStyle = C.yolk;
    map.forEach((row, y) => [...row].forEach((v, x) => v === '#' && c.fillRect(116 + x * 35, 70 + y * 35, 33, 33)));
    c.fillStyle = C.pink; c.fillRect(210, 370, 92, 24); c.fillRect(240, 346, 32, 24);
  });
  const sign = art(512, 150, (c) => { c.fillStyle = C.yolk; c.fillRect(0, 0, 512, 150); text(c, 'খেলা', 256, 84, 124, C.red); });
  const stick = new THREE.Group();
  stick.position.set(-0.34, 1.16, 0.42);
  stick.add(bake(group(tube([0, 0, 0], [-0.02, 0.26, 0.08], 0.03, steel), ball(0.095, C.red, [-0.02, 0.3, 0.09]))));
  const body = bake(group(
    panel(0.72), panel(-0.65), box(1.3, 0.86, 1.1, C.teal, [0, 0.43, 0]), box(1.3, 0.1, 0.58, C.white, [0, 1.13, 0.44], [0.33, 0, 0]),
    box(1.3, 0.9, 0.3, C.ink, [0, 1.62, -0.05], [-0.26, 0, 0]), mesh(new THREE.PlaneGeometry(1.08, 0.68), screen, [0, 1.62, 0.112], [-0.26, 0, 0]),
    box(1.3, 0.34, 0.8, C.yolk, [0, 2.25, -0.13]), mesh(new THREE.PlaneGeometry(1.2, 0.3), sign, [0, 2.25, 0.274]), box(1.3, 1.6, 0.1, C.teal, [0, 1.6, -0.5]),
    ...[C.red, C.yolk, C.green].map((c, i) => cyl(0.075, 0.075, 0.07, c, [0.08 + i * 0.2, 1.19, 0.43], [0.33, 0, 0])),
  ));
  return { root: group(body, stick), play: (t, k) => { stick.rotation.z = Math.sign(Math.sin(t * 5)) * 0.3 * k; } };
}

function stickers(): Toy {
  const g = new THREE.Group();
  const sheet = (draw: (c: CanvasRenderingContext2D) => void, r: number, x: number, y: number, z: number, tilt: number) => {
    const edge = cyl(r, r, 0.07, C.white, [0, 0, 0], [HALF, 0, 0], 64);
    const top = mesh(new THREE.CircleGeometry(r * 0.92, 64), art(512, 512, draw), [0, 0, 0.037]);
    const s = bake(group(edge, top));
    s.position.set(x, y, z);
    s.rotation.set(-0.12, 0, tilt);
    g.add(s);
  };
  const fill = (c: CanvasRenderingContext2D, color: string) => { c.fillStyle = color; c.fillRect(0, 0, 512, 512); };
  sheet((c) => { fill(c, C.teal); flower(c, 256, 256, 215); }, 0.78, -0.55, 1.62, -0.2, 0.2);
  sheet((c) => { fill(c, C.yolk); text(c, '৬৪', 256, 285, 300, C.red); }, 0.7, 0.72, 1.55, -0.05, -0.16);
  sheet((c) => { fill(c, C.red); text(c, '</>', 256, 262, 200, C.white); }, 0.66, -0.72, 0.68, 0.12, -0.22);
  sheet((c) => { fill(c, C.sky); c.fillStyle = C.ink; c.beginPath(); c.arc(170, 210, 34, 0, 7); c.arc(342, 210, 34, 0, 7); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.arc(256, 260, 118, 0.35, Math.PI - 0.35); c.stroke(); }, 0.74, 0.5, 0.75, 0.24, 0.12);
  const tilts = g.children.map((c) => c.rotation.z);
  return { root: g, play: (t, k) => g.children.forEach((c, i) => { c.rotation.z = tilts[i] + Math.sin(t * 2.4 + i * 1.6) * 0.2 * k; c.rotation.y = Math.sin(t * 1.7 + i) * 0.35 * k; }) };
}

function camera(): Toy {
  const strip = art(420, 480, (c) => {
    c.fillStyle = C.white; c.fillRect(0, 0, 420, 480);
    c.fillStyle = C.sky; c.fillRect(34, 34, 352, 330);
    [[130, C.pink], [220, C.yolk], [305, C.green]].forEach(([x, color], i) => {
      c.fillStyle = color as string; c.beginPath(); c.ellipse(x as number, 364, 48, 118 - i * 10, 0, Math.PI, 0); c.fill();
      c.fillStyle = C.wood; c.beginPath(); c.arc(x as number, 216 + i * 9, 42, 0, 7); c.fill();
      c.fillStyle = C.ink; for (const d of [-14, 14]) { c.beginPath(); c.arc((x as number) + d, 212 + i * 9, 5, 0, 7); c.fill(); }
    });
  });
  const photo = bake(group(box(0.94, 1.02, 0.02, C.white, [0, 0.42, 0.44], [-0.06, 0, 0.02], 0.008), mesh(new THREE.PlaneGeometry(0.92, 1.0), strip, [0, 0.42, 0.456], [-0.06, 0, 0.02])));
  const body = bake(group(
    box(1.9, 1.3, 0.8, C.yolk, [0, 1.42, 0], undefined, 0.2), box(1.94, 0.28, 0.84, C.pink, [0, 1.02, 0], undefined, 0.08), box(1.1, 0.07, 0.05, C.ink, [0, 0.9, 0.42]),
    cyl(0.5, 0.52, 0.3, C.white, [0, 1.56, 0.46], [HALF, 0, 0], 64), cyl(0.38, 0.38, 0.32, C.ink, [0, 1.56, 0.5], [HALF, 0, 0], 64), ring(0.3, 0.03, C.teal, [0, 1.56, 0.665]), ball(0.07, C.white, [-0.12, 1.69, 0.63]),
    box(0.36, 0.24, 0.06, C.white, [0.66, 1.88, 0.4]), box(0.24, 0.2, 0.06, C.ink, [-0.68, 1.88, 0.4]), cyl(0.12, 0.12, 0.12, C.red, [-0.62, 2.1, 0]),
  ));
  return { root: group(body, photo), play: (_, k) => { photo.position.set(0, (1 - k) * 0.55, (1 - k) * -0.12); } };
}

function blocks(): Toy {
  const cube = (letters: string[], color: string, on: string, s: number, x: number, y: number, z: number, r: number) => {
    const g = group(box(s, s, s, color, [0, 0, 0], undefined, 0.07));
    letters.forEach((l, i) => {
      const m = mesh(new THREE.PlaneGeometry(s * 0.78, s * 0.78), art(256, 256, (c) => { c.fillStyle = color; c.fillRect(0, 0, 256, 256); text(c, l, 128, 142, 190, on); }));
      m.rotation.y = i * HALF;
      m.position.set(Math.sin(i * HALF) * (s / 2 + 0.002), 0, Math.cos(i * HALF) * (s / 2 + 0.002));
      m.castShadow = false;
      g.add(m);
    });
    g.position.set(x, y, z);
    g.rotation.y = r;
    return g;
  };
  const all = [
    cube(['ক', '{', 'A', '7'], C.red, C.white, 0.92, -0.52, 0.46, 0, 0.18), cube(['{ }', 'খ', '#', 'B'], C.teal, C.white, 0.92, 0.5, 0.46, 0.06, -0.14),
    cube(['</', 'গ', '1', '}'], C.yolk, C.ink, 0.82, -0.08, 1.33, 0, -0.1), cube(['?', '!', 'ঘ', '='], C.pink, C.white, 0.6, 0.0, 2.04, 0, 0.35),
  ];
  const rest = all.map((c) => c.position.y);
  return { root: group(...all), play: (t, k) => all.forEach((c, i) => { c.position.y = rest[i] + (i > 1 ? Math.max(0, Math.sin(t * 3 - i)) * 0.22 * k * (i - 1) : 0); if (i === 3) c.rotation.y = 0.35 + t * 0.6; }) };
}

export const toys = [demoTable, robot, stopwatch, arcade, stickers, camera, blocks];
