// Painted wooden toys, modelled in code. Shared by the map journey and the fair.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = {
  ink: '#12282b', white: '#fffaf0', yolk: '#ffbe1a', pink: '#f02d7d', red: '#e2331c', orange: '#ff7a1f',
  green: '#0c8a5b', teal: '#0c7f8c', sky: '#8fd6ef', wood: '#e0a968',
};
export const SKIN = ['#e0a968', '#cf9259', '#b9774a', '#98603a'];
export const HAIR = [C.ink, '#1c1512', '#3a2318'];
export type Vec = [number, number, number];

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const ease = (t: number) => t * t * (3 - 2 * t);
/** 0 before a, 1 after b, eased between. */
export const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

const paints = new Map<string, THREE.MeshStandardMaterial>();
/** Enamel paint on wood. A plain material: a varnish layer costs phones a third of each frame for a glint. */
export function paint(color: string) {
  let m = paints.get(color);
  if (!m) paints.set(color, (m = new THREE.MeshStandardMaterial({ color, roughness: 0.36 })));
  return m;
}
const steel = new THREE.MeshStandardMaterial({ color: '#c9d2d6', roughness: 0.25, metalness: 0.9 });

export function makeStage(canvas: HTMLCanvasElement, fov: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // scenes ask for new shadows only when something moved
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
  let quality = 1, slow = 0, seen = 0, spent = 0;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 1.6) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  };
  /** Feed it frame times while the scene moves. A device that can't keep up gets fewer pixels, not fewer frames. */
  const tune = (dt: number) => {
    seen++;
    spent += dt;
    if (dt > 0.023) slow++;
    // judge after 30 frames, or sooner when each one takes so long that 30 would be a long wait
    if (seen < 30 && (spent < 0.8 || seen < 6)) return;
    if (slow > seen * 0.47 && quality > 0.5) { quality = Math.max(0.45, quality * (spent / seen > 0.06 ? 0.65 : 0.8)); resize(); }
    seen = slow = spent = 0;
  };
  return { renderer, scene, camera, sun, resize, tune, calm: () => quality < 0.7 };
}

/** Folds a finished model into one mesh per material, so a rickshaw with 200 parts draws in a dozen calls. */
export function bake(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert(), sets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()) as THREE.BufferGeometry, m = o.matrixWorld.clone().premultiply(inverse);
    g.applyMatrix4(m);
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    const mat = o.material as THREE.Material;
    if (!sets.has(mat)) sets.set(mat, []);
    sets.get(mat)!.push(g);
  });
  const out = new THREE.Group();
  for (const [mat, list] of sets) out.add(mesh(mergeGeometries(list)!, mat));
  return out;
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
export const ball = (r: number, mat: THREE.Material | string, at?: Vec) => mesh(new THREE.SphereGeometry(r, r < 0.05 ? 10 : 24, r < 0.05 ? 7 : 16), mat, at);
export const ring = (r: number, t: number, mat: THREE.Material | string, at?: Vec, rot?: Vec, arc = Math.PI * 2) =>
  mesh(new THREE.TorusGeometry(r, t, t < 0.02 ? 6 : 10, 40, arc), mat, at, rot);
export function tube(a: Vec, b: Vec, r: number, mat: THREE.Material | string) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va);
  const m = mesh(new THREE.CylinderGeometry(r, r, dir.length(), r < 0.01 ? 4 : 10), mat);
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
  return new THREE.MeshStandardMaterial({ map: canvasTexture(w, h, draw), roughness: 0.38, side });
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
  const pts = seg > 12
    ? [[0, 0], [0.21, 0], [0.235, 0.03], [0.225, 0.1], [0.17, 0.42], [0.125, 0.56], [0.1, 0.61], [0.13, 0.645], [0.182, 0.73], [0.196, 0.815], [0.17, 0.905], [0.1, 0.975], [0, 1]]
    : [[0.23, 0], [0.225, 0.1], [0.1, 0.61], [0, 0.68]]; // the crowd: a thousand of them, never seen from below. Heads are separate, see crowdHead()
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}
/** Head with eyes for the crowd, looking along +x. White where the instance colour, a skin tone, shows through. */
export function crowdHead(seg: number) {
  const tint = (g: THREE.BufferGeometry, color: string) => {
    const flat = g.index ? g.toNonIndexed() : g, n = flat.attributes.position.count, c = new THREE.Color(color);
    flat.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
    return flat;
  };
  return mergeGeometries([
    tint(new THREE.SphereGeometry(0.2, seg - 1, seg > 7 ? 6 : 5).translate(0, 0.8, 0), '#fff'),
    ...[-0.08, 0.08].map((z) => tint(new THREE.OctahedronGeometry(0.034).translate(0.185, 0.83, z), C.ink)),
  ])!;
}
export const crowdHair = (seg: number) => new THREE.SphereGeometry(0.228, seg - 1, 3, 0, Math.PI * 2, 0, 1.3).rotateZ(0.6).translate(0, 0.803, 0);

const hairs = new Map<string, THREE.Material>();
function hairPaint(color: string) {
  let m = hairs.get(color);
  if (!m) hairs.set(color, (m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, side: THREE.DoubleSide })));
  return m;
}
export type Hair = 'short' | 'bun' | 'bob' | 'scarf' | 'cap';
/** A peg person with a face, looking along +x. */
export function peg(color: string, size = 1, at: Vec = [0, 0, 0], hair: Hair = 'short', hairColor = C.ink, skin = C.wood) {
  const eyes = group(...[-0.075, 0.075].map((z) => ball(0.024, C.ink, [0.196, 0, z])));
  eyes.name = 'eyes';
  eyes.position.y = 0.825;
  const g = group(mesh(pegGeometry(36), color), ball(0.212, skin, [0, 0.8, 0]), eyes);
  const smile = mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 20, Math.PI * 0.8), C.ink, [0.205, 0.79, 0], [0, Math.PI / 2, 0]);
  smile.rotateZ(Math.PI * 1.1);
  g.add(smile);
  // a shell over the back and top of the head, tipped away from the face
  const shell = (r: number, reach: number, tip: number) => mesh(new THREE.SphereGeometry(r, 32, 20, 0, Math.PI * 2, 0, reach), hairPaint(hairColor), [0, 0.803, 0], [0, 0, tip]);
  if (hair === 'short') g.add(shell(0.228, 1.38, 0.5));
  if (hair === 'bun') g.add(shell(0.228, 1.42, 0.55), ball(0.095, hairColor, [-0.1, 1.05, 0]));
  if (hair === 'bob') g.add(shell(0.24, 1.95, 0.95));
  if (hair === 'scarf') g.add(shell(0.24, 2.12, 1.05), cyl(0.15, 0.235, 0.2, hairColor, [-0.015, 0.6, 0]));
  if (hair === 'cap') g.add(shell(0.232, 1.2, 0.2), cyl(0.13, 0.13, 0.022, hairColor, [0.2, 0.905, 0], [0, 0, -0.12]));
  g.scale.setScalar(size);
  g.position.set(...at);
  return g;
}

/** A peg person who blinks. Extras are baked into the body. */
export function person(color: string, hair: Hair, hairColor: string, skin: string, ...extras: THREE.Object3D[]) {
  const g = peg(color, 1, [0, 0, 0], hair, hairColor, skin), eyes = g.getObjectByName('eyes')!;
  g.remove(eyes);
  if (extras.length) g.add(...extras);
  const root = group(bake(g), eyes), offset = Math.random() * 5;
  return {
    root,
    blink(t: number) { eyes.scale.y = (t + offset) % (3.4 + offset * 0.3) < 0.13 ? 0.12 : 1; },
  };
}
/** One jump over u = 0 to 1, with a crouch before and a squash on landing. y is in body heights. */
export function hop(u: number) {
  if (u <= 0 || u >= 1) return { y: 0, squash: 1 };
  if (u < 0.2) return { y: 0, squash: 1 - Math.sin((u / 0.2) * Math.PI) * 0.12 };
  if (u > 0.75) return { y: 0, squash: 1 - Math.sin(((u - 0.75) / 0.25) * Math.PI) * 0.09 };
  const k = (u - 0.2) / 0.55;
  return { y: 4 * k * (1 - k) * 0.3, squash: 1 + Math.sin(k * Math.PI) * 0.05 };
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
    const m = hairPaint(color);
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
export { THREE, steel, hairPaint };
