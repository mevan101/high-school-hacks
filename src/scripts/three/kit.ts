// Painted wooden toys, modelled in code. Shared by the map journey and the fair.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = {
  ink: '#12282b', white: '#fffaf0', yolk: '#ffbe1a', pink: '#f02d7d', red: '#e2331c', orange: '#ff7a1f',
  green: '#0c8a5b', teal: '#0c7f8c', sky: '#8fd6ef', wood: '#e0a968',
};
export type Vec = [number, number, number];

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const ease = (t: number) => t * t * (3 - 2 * t);
/** 0 before a, 1 after b, eased between. */
export const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

const paints = new Map<string, THREE.MeshPhysicalMaterial>();
/** Enamel paint on wood: soft base with a varnish coat. */
export function paint(color: string) {
  let m = paints.get(color);
  if (!m) paints.set(color, (m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.28 })));
  return m;
}
const steel = new THREE.MeshStandardMaterial({ color: '#c9d2d6', roughness: 0.25, metalness: 0.9 });

export function makeStage(canvas: HTMLCanvasElement, fov: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();
  const sun = new THREE.DirectionalLight('#fff1d8', 1.75);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 80);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.6 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  return { renderer, scene, camera, sun, resize };
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material | string, at: Vec = [0, 0, 0], rot: Vec = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? paint(mat) : mat);
  m.position.set(...at);
  m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const box = (w: number, h: number, d: number, mat: THREE.Material | string, at?: Vec, rot?: Vec, r = 0.03) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat, at, rot);
export const cyl = (r1: number, r2: number, h: number, mat: THREE.Material | string, at?: Vec, rot?: Vec, seg = 32) =>
  mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, at, rot);
export const ball = (r: number, mat: THREE.Material | string, at?: Vec) => mesh(new THREE.SphereGeometry(r, 24, 16), mat, at);
export const ring = (r: number, t: number, mat: THREE.Material | string, at?: Vec, rot?: Vec, arc = Math.PI * 2) =>
  mesh(new THREE.TorusGeometry(r, t, 10, 40, arc), mat, at, rot);
export function tube(a: Vec, b: Vec, r: number, mat: THREE.Material | string) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va);
  const m = mesh(new THREE.CylinderGeometry(r, r, dir.length(), 10), mat);
  m.position.copy(va).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}
export function group(...parts: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.add(...parts);
  return g;
}

export function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function art(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, side: THREE.Side = THREE.FrontSide) {
  return new THREE.MeshPhysicalMaterial({ map: canvasTexture(w, h, draw), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25, side });
}
/** The layered flower painted on rickshaw panels. */
export function flower(c: CanvasRenderingContext2D, x: number, y: number, r: number, colors = [C.pink, C.white, C.yolk]) {
  colors.forEach((color, k) => {
    const rr = r * (1 - k * 0.3), n = 10 - k * 2;
    c.fillStyle = color;
    for (let i = 0; i < n; i++) {
      c.save();
      c.translate(x, y);
      c.rotate((i / n) * Math.PI * 2 + k * 0.3);
      c.beginPath();
      c.ellipse(0, -rr * 0.6, rr * 0.24, rr * 0.42, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  });
  c.fillStyle = C.red;
  c.beginPath();
  c.arc(x, y, r * 0.17, 0, Math.PI * 2);
  c.fill();
}

/** Peg person: one lathed profile, foot at y = 0, one unit tall. */
export function pegGeometry(seg: number) {
  const pts = [[0, 0], [0.21, 0], [0.235, 0.03], [0.225, 0.1], [0.17, 0.42], [0.125, 0.56], [0.1, 0.61], [0.13, 0.645], [0.182, 0.73], [0.196, 0.815], [0.17, 0.905], [0.1, 0.975], [0, 1]];
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}
export type Hair = 'short' | 'bun' | 'bob' | 'scarf' | 'cap';
/** A peg person with a face, looking along +x. */
export function peg(color: string, size = 1, at: Vec = [0, 0, 0], hair: Hair = 'short', hairColor = C.ink) {
  const g = group(mesh(pegGeometry(36), color), ball(0.212, C.wood, [0, 0.8, 0]));
  for (const z of [-0.075, 0.075]) g.add(ball(0.021, C.ink, [0.198, 0.825, z]));
  const smile = mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 20, Math.PI * 0.8), C.ink, [0.205, 0.79, 0], [0, Math.PI / 2, 0]);
  smile.rotateZ(Math.PI * 1.1);
  g.add(smile);
  // a shell over the back and top of the head, tipped away from the face
  const shell = (r: number, reach: number, tip: number) => mesh(new THREE.SphereGeometry(r, 32, 20, 0, Math.PI * 2, 0, reach), new THREE.MeshPhysicalMaterial({ color: hairColor, roughness: 0.55, clearcoat: 0.4, side: THREE.DoubleSide }), [0, 0.803, 0], [0, 0, tip]);
  if (hair === 'short') g.add(shell(0.228, 1.38, 0.5));
  if (hair === 'bun') g.add(shell(0.228, 1.42, 0.55), ball(0.095, hairColor, [-0.1, 1.05, 0]));
  if (hair === 'bob') g.add(shell(0.24, 1.95, 0.95));
  if (hair === 'scarf') g.add(shell(0.24, 2.12, 1.05), cyl(0.15, 0.235, 0.2, hairColor, [-0.015, 0.6, 0]));
  if (hair === 'cap') g.add(shell(0.232, 1.2, 0.2), cyl(0.13, 0.13, 0.022, hairColor, [0.2, 0.905, 0], [0, 0, -0.12]));
  g.scale.setScalar(size);
  g.position.set(...at);
  return g;
}

function wheel(r: number) {
  const g = group(ring(r, r * 0.1, C.ink), ring(r * 0.88, r * 0.035, steel), cyl(r * 0.13, r * 0.13, r * 0.34, C.yolk, [0, 0, 0], [Math.PI / 2, 0, 0], 16));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI;
    g.add(tube([Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0], [-Math.cos(a) * r * 0.9, -Math.sin(a) * r * 0.9, 0], r * 0.014, steel));
  }
  return g;
}

/** Cycle rickshaw facing +x, about 1.3 units long, wheels on y = 0. */
export function rickshaw() {
  const R = 0.21;
  const wheels = [wheel(R), wheel(R), wheel(R)];
  wheels[0].position.set(0.56, R, 0);
  wheels[1].position.set(-0.3, R, 0.25);
  wheels[2].position.set(-0.3, R, -0.25);

  const hoodArt = art(1024, 512, (c) => {
    c.fillStyle = C.red;
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = C.yolk;
    for (const y of [26, 462]) c.fillRect(0, y, 1024, 24);
    for (let i = 0; i < 4; i++) flower(c, 128 + i * 256, 256, 118, i % 2 ? [C.yolk, C.white, C.pink] : [C.sky, C.white, C.yolk]);
    c.fillStyle = C.white;
    for (let i = 0; i < 32; i++) for (const y of [74, 438]) { c.beginPath(); c.arc(16 + i * 32, y, 7, 0, 7); c.fill(); }
  }, THREE.DoubleSide);
  const hood = mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.46, 28, 1, true, 0, Math.PI * 0.86), hoodArt);
  hood.geometry.rotateX(Math.PI / 2);
  const hoodGroup = group(hood);
  for (let i = 0; i < 4; i++) {
    const a = (i / 3) * Math.PI * 0.86 - Math.PI / 2;
    hoodGroup.add(tube([Math.cos(a) * 0.294, Math.sin(a) * 0.294, -0.24], [Math.cos(a) * 0.294, Math.sin(a) * 0.294, 0.24], 0.011, C.yolk));
  }
  hoodGroup.position.set(-0.3, 0.6, 0);
  hoodGroup.rotation.z = Math.PI * 0.72;

  const back = mesh(new THREE.PlaneGeometry(0.44, 0.24), art(660, 360, (c) => {
    c.fillStyle = C.teal;
    c.fillRect(0, 0, 660, 360);
    c.strokeStyle = C.yolk;
    c.lineWidth = 18;
    c.strokeRect(18, 18, 624, 324);
    flower(c, 110, 180, 84);
    flower(c, 550, 180, 84);
    c.fillStyle = C.white;
    c.textAlign = 'center';
    c.font = '800 118px "Anek Bangla Variable", sans-serif';
    c.fillText('ঢাকা', 330, 218);
  }), [-0.545, 0.4, 0], [0, -Math.PI / 2, 0]);

  const frame = group(
    tube([-0.3, R, 0], [0.12, 0.2, 0], 0.018, C.teal), tube([0.12, 0.2, 0], [0.46, 0.48, 0], 0.018, C.teal), tube([0.14, 0.2, 0], [0.12, 0.5, 0], 0.018, C.teal),
    tube([0.12, 0.44, 0], [0.45, 0.5, 0], 0.018, C.teal), tube([0.42, 0.6, 0], [0.56, R, 0.045], 0.014, C.yolk), tube([0.42, 0.6, 0], [0.56, R, -0.045], 0.014, C.yolk),
    tube([0.38, 0.62, -0.17], [0.38, 0.62, 0.17], 0.014, steel), ball(0.026, C.pink, [0.38, 0.62, 0.18]), ball(0.026, C.pink, [0.38, 0.62, -0.18]),
    tube([-0.3, R, -0.27], [-0.3, R, 0.27], 0.016, steel), box(0.13, 0.04, 0.09, C.ink, [0.12, 0.52, 0], [0, 0, 0], 0.018), ring(0.065, 0.012, steel, [0.13, 0.2, 0.05]),
  );
  const body = group(
    box(0.4, 0.05, 0.42, C.green, [-0.24, 0.27, 0]), box(0.05, 0.24, 0.44, C.yolk, [-0.52, 0.4, 0]), box(0.26, 0.11, 0.38, C.red, [-0.36, 0.34, 0], [0, 0, 0], 0.045),
    box(0.3, 0.13, 0.025, C.yolk, [-0.32, 0.43, 0.22]), box(0.3, 0.13, 0.025, C.yolk, [-0.32, 0.43, -0.22]), box(0.16, 0.025, 0.38, C.orange, [0.0, 0.25, 0]),
  );
  const riders = group(peg(C.teal, 0.42, [0.12, 0.53, 0], 'cap', C.red), peg(C.pink, 0.33, [-0.3, 0.39, 0.09], 'bun'), peg(C.pink, 0.33, [-0.3, 0.39, -0.09]));
  const root = group(frame, body, hoodGroup, back, riders, ...wheels);
  return { root, roll: (d: number) => wheels.forEach((w) => (w.rotation.z = -d / R)) };
}

/** Striped fair tent with a round deck. Deck top at y = 0. */
export function tent(radius: number, height: number) {
  const g = group(
    cyl(radius, radius * 0.97, 0.14, C.pink, [0, -0.07, 0], undefined, 64), ring(radius, 0.035, C.yolk, [0, -0.03, 0], [Math.PI / 2, 0, 0]),
    cyl(radius * 0.9, radius * 0.88, 0.5, C.white, [0, -0.36, 0], undefined, 64),
  );
  const N = 20, roofR = radius * 1.06, step = (Math.PI * 2) / N;
  for (let i = 0; i < N; i++) {
    const color = i % 2 ? C.white : C.red;
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, clearcoat: 0.3, side: THREE.DoubleSide });
    g.add(mesh(new THREE.CylinderGeometry(0.05, roofR, height * 0.62, 4, 1, true, i * step, step), m, [0, height * 1.31, 0]));
    const a = (i + 0.5) * step;
    const flap = mesh(new THREE.CircleGeometry(roofR * Math.sin(step / 2), 16, Math.PI, Math.PI), m, [Math.sin(a) * roofR * 0.988, height, Math.cos(a) * roofR * 0.988], [0, a, 0]);
    g.add(flap);
    if (i % 4 === 0) {
      const x = Math.sin(i * step) * radius * 0.93, z = Math.cos(i * step) * radius * 0.93;
      g.add(tube([x, 0, z], [x, height, z], 0.026, C.yolk));
    }
  }
  g.add(ball(0.085, C.yolk, [0, height * 1.64, 0]), tube([0, height * 1.62, 0], [0, height * 2.05, 0], 0.014, C.ink));
  const flag = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.34, -0.1), new THREE.Vector2(0, -0.2)]);
  g.add(mesh(new THREE.ExtrudeGeometry(flag, { depth: 0.014, bevelEnabled: false }), C.pink, [0.01, height * 2.04, 0]));
  return g;
}
export { THREE, steel };
