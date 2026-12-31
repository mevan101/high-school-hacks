// Still pictures for the calmer half of the page: parents, sponsors and questions. The site never loads this file;
// scripts/stills.mjs draws each prop once and saves it to public/stills/, so they cost a visitor one small image.
import { THREE, C, SKIN, HAIR, makeStage, mesh, group, box, cyl, ball, ring, tube, peg, tent, steel, art, type Hair } from './kit';
import { rickshaw, DESIGNS } from './rickshaw';

const HALF = Math.PI / 2;
/** A peg person turned to the camera. yaw swings them to their left or right. */
const stand = (x: number, z: number, size: number, yaw: number, color: string, hair: Hair, hairColor: string, skin: string, ...extras: THREE.Object3D[]) => {
  const p = peg(color, 1, [0, 0, 0], hair, hairColor, skin);
  p.add(...extras);
  const g = group(p);
  g.position.set(x, 0, z);
  g.scale.setScalar(size);
  g.rotation.y = -HALF + yaw;
  return g;
};
const letter = (t: string, color: string, on: string) => art(256, 256, (c) => {
  c.fillStyle = color; c.fillRect(0, 0, 256, 256);
  c.fillStyle = on; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '800 200px "Anek Bangla Variable", "Anek Latin Variable", sans-serif';
  c.fillText(t, 128, 144);
});
const cube = (t: string, color: string, on: string, s: number, x: number, y: number, z: number, yaw: number) => {
  const g = group(box(s, s, s, color, [0, 0, 0], undefined, 0.07), mesh(new THREE.PlaneGeometry(s * 0.78, s * 0.78), letter(t, color, on), [0, 0, s / 2 + 0.002]));
  g.position.set(x, y + s / 2, z);
  g.rotation.y = yaw;
  return g;
};

/** Mother, father and two children around a signed form. */
function family() {
  const form = art(420, 560, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 420, 560);
    c.fillStyle = C.pink; c.fillRect(44, 48, 230, 34);
    c.fillStyle = C.ink; for (const y of [130, 200, 270]) { c.fillRect(110, y, 250, 14); c.lineWidth = 7; c.strokeStyle = C.ink; c.strokeRect(46, y - 18, 40, 40); }
    c.strokeStyle = C.green; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round';
    for (const y of [130, 200, 270]) { c.beginPath(); c.moveTo(50, y); c.lineTo(66, y + 18); c.lineTo(98, y - 28); c.stroke(); }
    c.fillStyle = C.ink; c.fillRect(46, 486, 320, 6);
    c.strokeStyle = '#1f5fbf'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(70, 460); c.bezierCurveTo(110, 360, 130, 500, 160, 440); c.bezierCurveTo(190, 390, 190, 500, 230, 446); c.bezierCurveTo(260, 410, 270, 480, 330, 436); c.stroke();
  });
  const board = group(box(1.02, 1.34, 0.05, C.teal, [0, 0, 0], undefined, 0.04), mesh(new THREE.PlaneGeometry(0.88, 1.17), form, [0, -0.03, 0.027]), box(0.36, 0.1, 0.07, steel, [0, 0.62, 0.02], undefined, 0.03));
  board.position.set(0.02, 0.66, 0.95);
  board.rotation.set(-0.14, 0.06, 0);
  const pen = group(cyl(0.04, 0.04, 0.62, C.yolk, [0, 0.36, 0], undefined, 20), cyl(0.04, 0.006, 0.1, C.ink, [0, 0, 0], undefined, 20), cyl(0.043, 0.043, 0.1, C.red, [0, 0.7, 0], undefined, 20));
  pen.position.set(0.72, 0.06, 1.15);
  pen.rotation.set(0.1, 0, -0.5);
  return group(
    stand(-0.95, -0.1, 2.0, 0.3, C.pink, 'scarf', C.green, SKIN[1]),
    stand(0.98, -0.2, 2.15, -0.28, C.teal, 'short', HAIR[1], SKIN[2]),
    stand(-1.7, 0.6, 1.2, 0.5, C.yolk, 'bun', HAIR[0], SKIN[1]),
    stand(1.72, 0.55, 1.42, -0.45, C.red, 'short', HAIR[2], SKIN[0]),
    board, pen,
  );
}

/** Gold: a junior and a senior on one stage under bunting. */
function stageShow() {
  const g = group(box(3.5, 0.34, 1.7, C.pink, [0, 0.17, 0], undefined, 0.05), box(3.56, 0.09, 1.76, C.yolk, [0, 0.37, 0], undefined, 0.04), box(1.2, 0.17, 0.42, C.white, [0, 0.085, 1.02]));
  for (const s of [-1, 1]) g.add(tube([s * 1.62, 0.4, -0.55], [s * 1.62, 2.7, -0.55], 0.045, C.white), ball(0.09, C.yolk, [s * 1.62, 2.74, -0.55]));
  const flags = [C.red, C.white, C.green, C.yolk, C.teal, C.white, C.red, C.yolk, C.green], at = (u: number): [number, number, number] => [(u - 0.5) * 3.24, 2.66 - Math.sin(u * Math.PI) * 0.36, -0.55];
  for (let i = 0; i < 18; i++) g.add(tube(at(i / 18), at((i + 1) / 18), 0.012, C.ink));
  const flag = new THREE.Shape([[-0.15, 0], [0.15, 0], [0, -0.36]].map(([x, y]) => new THREE.Vector2(x, y)));
  flags.forEach((c, i) => { const [x, y, z] = at((i + 0.5) / 9); g.add(mesh(new THREE.ExtrudeGeometry(flag, { depth: 0.012, bevelEnabled: false }), c, [x, y, z], [0, 0, ((i + 0.5) / 9 - 0.5) * 0.7])); });
  const laptop = () => [box(0.2, 0.02, 0.32, C.white, [0.31, 0.4, 0], undefined, 0.01), box(0.02, 0.22, 0.32, C.white, [0.42, 0.51, 0], [0, 0, -0.25], 0.01)];
  const a = stand(-0.62, 0.1, 1.3, 0.3, C.yolk, 'bob', HAIR[0], SKIN[1], ...laptop()), b = stand(0.62, 0, 1.75, -0.3, C.teal, 'short', HAIR[1], SKIN[2]);
  a.position.y = b.position.y = 0.41;
  g.add(a, b);
  return g;
}

/** Track / Challenge: a stack of blocks with one question still open. */
const puzzle = () => group(
  cube('ক', C.red, C.white, 1.05, -1.17, 0, 0, 0.16), cube('?', C.yolk, C.ink, 1.25, 0.17, 0, 0.1, -0.2), cube('{ }', C.green, C.white, 0.92, -0.75, 1.05, -0.05, 0.3),
  stand(1.32, 0.45, 1.35, -0.75, C.pink, 'cap', C.teal, SKIN[2]),
);

/** In-kind / Credits: a tiffin carrier (stacked steel bowls, side clamps, wire handle), a laptop, a board and tape. */
function supplies() {
  const tiffin = new THREE.Group(), bright = new THREE.MeshStandardMaterial({ color: '#dfe6e8', roughness: 0.3, metalness: 0.55 });
  for (let i = 0; i < 4; i++) tiffin.add(cyl(0.5, 0.47, 0.4, bright, [0, 0.22 + i * 0.44, 0], undefined, 56), ring(0.5, 0.026, bright, [0, 0.43 + i * 0.44, 0], [HALF, 0, 0]));
  tiffin.add(cyl(0.3, 0.5, 0.09, bright, [0, 1.8, 0], undefined, 56), ball(0.06, C.red, [0, 1.88, 0]));
  for (const s of [-1, 1]) tiffin.add(box(0.035, 1.78, 0.13, bright, [s * 0.55, 0.95, 0], undefined, 0.015), box(0.07, 0.2, 0.17, C.red, [s * 0.57, 1.66, 0], undefined, 0.025), tube([s * 0.55, 1.8, 0], [s * 0.4, 2.12, 0], 0.028, bright));
  tiffin.add(tube([-0.41, 2.12, 0], [0.41, 2.12, 0], 0.028, bright), cyl(0.055, 0.055, 0.42, C.red, [0, 2.12, 0], [0, 0, HALF], 20));
  tiffin.position.set(-0.95, 0, -0.1);
  tiffin.rotation.y = 0.35;
  const screen = art(512, 330, (c) => { c.fillStyle = C.ink; c.fillRect(0, 0, 512, 330); [[C.pink, 60, 190], [C.yolk, 100, 260], [C.sky, 100, 150], [C.white, 60, 90]].forEach(([k, x, w], i) => { c.fillStyle = k as string; c.fillRect(x as number, 60 + i * 56, w as number, 24); }); });
  const laptop = group(box(1.6, 0.07, 1.05, C.white, [0, 0.035, 0], undefined, 0.03), box(1.6, 1.06, 0.06, C.white, [0, 0.55, -0.62], [-0.2, 0, 0], 0.03), mesh(new THREE.PlaneGeometry(1.44, 0.92), screen, [0, 0.56, -0.585], [-0.2, 0, 0]), box(1.36, 0.02, 0.5, C.ink, [0, 0.075, -0.16], undefined, 0.01));
  laptop.position.set(0.72, 0, 0.1);
  laptop.rotation.y = -0.28;
  const chip = group(box(0.72, 0.05, 0.46, C.green, [0, 0.03, 0], undefined, 0.02), box(0.18, 0.05, 0.18, C.ink, [0.02, 0.08, 0], undefined, 0.01), box(0.12, 0.09, 0.14, steel, [-0.32, 0.09, 0], undefined, 0.01), ...[-0.18, -0.06, 0.06, 0.18].map((x) => box(0.05, 0.05, 0.05, C.yolk, [x + 0.06, 0.08, 0.17], undefined, 0.008)));
  chip.position.set(-0.15, 0, 1.0);
  chip.rotation.y = 0.4;
  return group(tiffin, laptop, chip);
}

function bigTent() {
  const t = tent(1.3, 1.1);
  t.position.y = 0.61;
  t.rotation.y = Math.PI / 5; // so no pole stands in front of a face
  return group(t, ...([[-0.55, 0.5, C.teal, 'short', 0], [0, 0.72, C.yolk, 'scarf', 1], [0.55, 0.45, C.red, 'bun', 2]] as const).map(([x, z, c, h, s]) => { const p = stand(x, z, 0.78, 0, c, h, h === 'scarf' ? C.green : HAIR[s], SKIN[s]); p.position.y = 0.61; return p; }));
}

/** Questions: three people wondering, with the marks over their heads. */
function askers() {
  const mark = (x: number, y: number, s: number, color: string, tilt: number) => {
    const g = group(ring(0.24, 0.085, color, [0, 0.42, 0], [0, 0, -HALF], Math.PI * 1.5), tube([0.0, 0.18, 0], [0, 0.0, 0], 0.085, color), ball(0.085, color, [0, 0.0, 0]), ball(0.105, color, [0, -0.24, 0]));
    g.position.set(x, y, 0); g.scale.setScalar(s); g.rotation.z = tilt;
    return g;
  };
  return group(
    stand(-1.5, 0.1, 1.45, 0.35, C.teal, 'bun', HAIR[0], SKIN[2]), stand(0, 0, 1.95, 0, C.pink, 'scarf', C.yolk, SKIN[1]), stand(1.45, 0.15, 1.2, -0.4, C.red, 'short', HAIR[1], SKIN[0]),
    mark(-1.5, 2.0, 0.85, C.red, 0.14), mark(0, 2.55, 1.1, C.teal, -0.06), mark(1.45, 1.75, 0.75, C.pink, -0.18),
  );
}

/** name: [model, width, height, world units across, height the camera looks at, camera lift in degrees] */
export const props: Record<string, [() => THREE.Object3D, number, number, number, number, number]> = {
  family: [family, 1000, 640, 4.7, 1.0, 9],
  tent: [bigTent, 700, 640, 3.95, 1.34, 9],
  stage: [stageShow, 760, 640, 3.95, 1.35, 9],
  puzzle: [puzzle, 760, 520, 3.9, 0.98, 10],
  supplies: [supplies, 760, 600, 3.7, 0.86, 14],
  mini: [() => rickshaw('ঢাকা', DESIGNS[0]).root, 320, 240, 3.1, 1.02, 3], // rides along the menu bar
  askers: [askers, 860, 720, 4.6, 1.75, 6],
};

/** Draws one prop on a clear background and returns it as a PNG data address. */
export async function shoot(name: string) {
  await Promise.all([document.fonts.load('800 200px "Anek Bangla Variable"', 'ক'), document.fonts.load('800 200px "Anek Latin Variable"', '?')]);
  const [model, w, h, across, look, lift] = props[name], canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'fixed', left: 0, top: 0, width: `${w}px`, height: `${h}px` });
  document.body.append(canvas);
  const { renderer, scene, camera, sun, resize } = makeStage(canvas, 20);
  resize();
  const floor = mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.22 }), [0, 0, 0], [-HALF, 0, 0]);
  floor.castShadow = false;
  scene.add(model(), floor);
  const dist = across / (2 * Math.tan(THREE.MathUtils.degToRad(10)) * camera.aspect), a = THREE.MathUtils.degToRad(lift);
  camera.position.set(0, look + Math.sin(a) * dist, Math.cos(a) * dist);
  camera.lookAt(0, look, 0);
  sun.position.set(-3.5, 8, 6);
  const s = sun.shadow.camera;
  s.left = s.bottom = -4; s.right = s.top = 4; s.near = 1; s.far = 24;
  s.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  const url = canvas.toDataURL('image/png');
  canvas.remove();
  renderer.dispose();
  return url;
}
