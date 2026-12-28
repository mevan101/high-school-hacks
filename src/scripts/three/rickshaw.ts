// A Dhaka cycle rickshaw, modelled from photographs of real ones: a full bicycle in front, a high bench with a sloping
// tin footboard, bright mudguards, and a tall ribbed hood covered in appliqué, tinsel, marigolds and a painted back.
import { THREE, C, steel, mesh, box, cyl, ball, ring, tube, group, peg, art, bake, flower, canvasTexture, hairPaint, SKIN, HAIR, clamp, type Vec } from './kit';

export interface Scheme { hood: string; petal: string; trim: string }
export const SCHEMES: Scheme[] = [
  { hood: C.red, petal: C.pink, trim: C.yolk },
  { hood: '#1f5fbf', petal: C.red, trim: C.yolk },
  { hood: C.green, petal: C.orange, trim: C.white },
  { hood: C.pink, petal: C.orange, trim: C.yolk },
];
const R = 0.25, AXLE = -0.46, FRONT = 0.74, BB: Vec = [0.2, 0.23, 0];
const tin = new THREE.MeshStandardMaterial({ color: '#dfe6e8', roughness: 0.22, metalness: 0.75, side: THREE.DoubleSide });
const skin = '#b9774a';

function wheel() {
  const spokes = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, b = a + (i % 2 ? 0.5 : -0.5);
    spokes.add(tube([Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, 0], [Math.cos(b) * 0.028, Math.sin(b) * 0.028, i % 4 < 2 ? 0.022 : -0.022], 0.0028, steel));
  }
  return bake(group(ring(R - 0.014, 0.015, C.ink), ring(R * 0.89, 0.007, steel), cyl(0.026, 0.026, 0.07, C.red, [0, 0, 0], [Math.PI / 2, 0, 0], 14), spokes));
}
/** Strip of metal bent over a wheel. */
function guard(r: number, w: number, from: number, to: number, mat: THREE.Material) {
  const g = new THREE.CylinderGeometry(r, r, w, 28, 1, true, from, to - from);
  g.rotateX(Math.PI / 2);
  return mesh(g, mat);
}
/** Flowers, vines and dots, the way hood appliqué is laid out: a big medallion, smaller ones around it. */
function applique(c: CanvasRenderingContext2D, w: number, h: number, s: Scheme) {
  c.fillStyle = s.hood;
  c.fillRect(0, 0, w, h);
  for (let x = 0; x < 4; x++) for (let y = 0; y < 5; y++) {
    const cx = ((x + 0.5) * w) / 4, cy = ((y + 0.5) * h) / 5, r = h / 13;
    c.fillStyle = s.trim;
    c.beginPath(); c.arc(cx, cy, r * 1.32, 0, 7); c.fill();
    c.fillStyle = (x + y) % 2 ? C.white : C.teal;
    c.beginPath(); c.arc(cx, cy, r * 1.14, 0, 7); c.fill();
    flower(c, cx, cy, r * 1.08, [s.petal, (x + y) % 2 ? C.yolk : C.white, C.yolk]);
  }
  c.fillStyle = C.white;
  for (let x = 1; x < 4; x++) for (let y = 0; y < 26; y++) { c.beginPath(); c.arc((x * w) / 4, (y + 0.5) * (h / 26), 5, 0, 7); c.fill(); }
}
/** The painted tin backboard: a village by a river, with a name on it. */
function backboard(c: CanvasRenderingContext2D, name: string) {
  const w = 768, h = 480;
  c.fillStyle = '#ffb43a'; c.fillRect(0, 0, w, h);
  c.fillStyle = C.red; c.beginPath(); c.arc(384, 214, 74, 0, 7); c.fill();
  c.fillStyle = '#ff8f57'; for (const [x, y, r] of [[150, 90, 120], [610, 74, 140]]) { c.beginPath(); c.ellipse(x, y, r, 15, 0, 0, 7); c.fill(); }
  c.fillStyle = C.green; c.beginPath(); c.moveTo(0, 226); c.quadraticCurveTo(180, 180, 330, 232); c.quadraticCurveTo(540, 188, w, 220); c.lineTo(w, 262); c.lineTo(0, 262); c.fill();
  c.fillStyle = '#2a86c8'; c.fillRect(0, 250, w, 92);
  c.strokeStyle = C.white; c.lineWidth = 5; for (const [x, y] of [[80, 280], [330, 300], [560, 276], [660, 314]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 64, y); c.stroke(); }
  // two thatched houses, a palm and a sail boat
  for (const x of [86, 196]) { c.fillStyle = '#c4722e'; c.fillRect(x, 184, 74, 52); c.fillStyle = C.yolk; c.beginPath(); c.moveTo(x - 20, 190); c.lineTo(x + 37, 136); c.lineTo(x + 94, 190); c.fill(); c.fillStyle = C.ink; c.fillRect(x + 28, 204, 20, 32); }
  c.strokeStyle = '#7a4320'; c.lineWidth = 12; c.beginPath(); c.moveTo(650, 236); c.quadraticCurveTo(630, 160, 656, 96); c.stroke();
  c.strokeStyle = '#0a6b46'; c.lineWidth = 15; c.lineCap = 'round';
  for (const a of [-2.9, -2.2, -1.5, -0.8, -0.1, 0.5, 2.6]) { c.beginPath(); c.moveTo(656, 96); c.quadraticCurveTo(656 + Math.cos(a) * 46, 84 + Math.sin(a) * 40, 656 + Math.cos(a) * 78, 112 + Math.sin(a) * 40); c.stroke(); }
  c.fillStyle = '#5a2d17'; c.beginPath(); c.moveTo(398, 292); c.quadraticCurveTo(470, 340, 552, 288); c.quadraticCurveTo(474, 312, 398, 292); c.fill();
  c.fillStyle = C.white; c.beginPath(); c.moveTo(474, 300); c.quadraticCurveTo(540, 260, 482, 196); c.fill();
  // name band
  c.fillStyle = C.red; c.fillRect(0, 342, w, 138);
  c.fillStyle = C.yolk; c.fillRect(0, 336, w, 12);
  flower(c, 74, 414, 50, [C.pink, C.white, C.yolk]); flower(c, w - 74, 414, 50, [C.pink, C.white, C.yolk]);
  c.fillStyle = C.white; c.textAlign = 'center'; c.textBaseline = 'middle';
  let px = 104;
  do c.font = `800 ${px}px "Anek Bangla Variable", sans-serif`; while (c.measureText(name).width > 500 && (px -= 6) > 40);
  c.fillText(name, w / 2, 424);
  c.strokeStyle = C.yolk; c.lineWidth = 22; c.strokeRect(0, 0, w, h);
}

const BACK = -0.8, RIM = -0.2, FOOT = 0.76, HALF = 0.31;
/** A point on the hood: u from back to front, v around the arch. It leans forward and its bamboo ribs show. */
function hoodAt(u: number, v: number): Vec {
  const a = v * Math.PI, s = Math.sin(a), c = Math.cos(a), rib = Math.abs(Math.sin(u * Math.PI * 4)) * 0.016;
  const high = 0.4 + 0.17 * Math.sin((0.25 + u * 0.75) * Math.PI * 0.62);
  return [BACK + (RIM - BACK) * u + 0.13 * s * (u - 0.25), FOOT + (high + rib) * Math.pow(s, 0.72), (HALF + rib * 0.6) * Math.sign(c) * Math.pow(Math.abs(c), 0.62)];
}
function sheet(nu: number, nv: number, at: (u: number, v: number) => Vec) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...at(uv.getX(i), uv.getY(i)));
  g.computeVertexNormals();
  return g;
}

/** Faces +x, wheels on y = 0, about 1.8 long and 1.35 tall. */
export function rickshaw(name = 'ঢাকা', scheme = SCHEMES[0], detail = true) {
  const hoodTex = canvasTexture(1024, 1024, (c) => applique(c, 1024, 1024, scheme));
  const backTex = canvasTexture(768, 480, (c) => backboard(c, name));
  const hoodMat = new THREE.MeshStandardMaterial({ map: hoodTex, roughness: 0.42, side: THREE.DoubleSide });
  const rearMat = new THREE.MeshStandardMaterial({ map: backTex, emissiveMap: backTex, emissive: '#ffffff', emissiveIntensity: 0.3, roughness: 0.32 });
  const floral = art(512, 128, (c) => { c.fillStyle = C.white; c.fillRect(0, 0, 512, 128); for (let i = 0; i < 5; i++) flower(c, 52 + i * 102, 64, 44, i % 2 ? [C.red, C.pink, C.yolk] : ['#1f5fbf', C.sky, C.yolk]); }, THREE.DoubleSide);
  const pleats = art(256, 128, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = [C.red, C.white, C.green, C.yolk][i % 4]; c.fillRect(i * 32, 0, 32, 128); } }, THREE.DoubleSide);
  const studs = art(512, 200, (c) => {
    c.fillStyle = C.teal; c.fillRect(0, 0, 512, 200);
    for (let i = 0; i < 4; i++) { c.fillStyle = [C.pink, C.yolk, C.pink, C.yolk][i]; c.fillRect(24 + i * 120, 34, 104, 132); flower(c, 76 + i * 120, 100, 48, [C.white, C.red, C.yolk]); }
    c.fillStyle = C.white; for (let i = 0; i < 26; i++) for (const y of [14, 186]) { c.beginPath(); c.arc(10 + i * 20, y, 6, 0, 7); c.fill(); }
  });
  const lotus = art(256, 256, (c) => { c.fillStyle = C.red; c.fillRect(0, 0, 256, 256); flower(c, 128, 128, 110, [C.yolk, C.pink, C.white]); });

  // bicycle
  const fixed = new THREE.Group(), black = C.ink;
  const pipe = (a: Vec, b: Vec, r = 0.013, m: string | THREE.Material = black) => fixed.add(tube(a, b, r, m));
  pipe(BB, [0.12, 0.62, 0]); pipe(BB, [0.56, 0.55, 0]); pipe([0.13, 0.56, 0], [0.56, 0.64, 0], 0.013, C.red); pipe([0.14, 0.5, 0], [0.56, 0.6, 0], 0.01, C.yolk);
  pipe([0.55, 0.72, 0], [0.59, 0.52, 0], 0.018, C.red);
  for (const z of [-0.035, 0.035]) { pipe([0.59, 0.53, z * 0.6], [FRONT, R, z], 0.01, steel); pipe([BB[0], BB[1], z], [AXLE, 0.27, z * 4.5], 0.013, C.green); }
  fixed.add(box(0.17, 0.045, 0.12, C.red, [0.1, 0.65, 0], undefined, 0.022), ring(0.062, 0.008, steel, [BB[0], BB[1], 0.045]));
  pipe([0.54, 0.71, 0], [0.52, 0.8, 0], 0.012, steel);
  for (const z of [-1, 1]) { pipe([0.52, 0.8, 0], [0.5, 0.83, z * 0.1], 0.01, steel); pipe([0.5, 0.83, z * 0.1], [0.4, 0.81, z * 0.18], 0.01, steel); fixed.add(cyl(0.016, 0.016, 0.07, C.pink, [0.375, 0.805, z * 0.186], [0, z * 0.6, Math.PI / 2], 10)); }
  fixed.add(cyl(0.03, 0.03, 0.022, steel, [0.485, 0.855, 0.07], undefined, 16), ball(0.024, steel, [0.485, 0.866, 0.07]));
  [C.pink, C.yolk, C.white, C.red, C.orange].forEach((c, i) => fixed.add(ball(0.026, c, [0.565 + (i % 2) * 0.02, 0.81 + (i % 3) * 0.022, (i - 2) * 0.026])));
  const fg = guard(R + 0.02, 0.06, 2.7, 4.7, floral); fg.position.set(FRONT, R, 0); fixed.add(fg);
  pipe([AXLE, R, -0.33], [AXLE, R, 0.33], 0.014, steel);

  // bench, footboard, side wings
  fixed.add(
    box(0.42, 0.05, 0.56, C.green, [-0.54, 0.34, 0]), box(0.36, 0.2, 0.54, C.teal, [-0.58, 0.45, 0]), mesh(new THREE.PlaneGeometry(0.52, 0.17), studs, [-0.398, 0.455, 0], [0, Math.PI / 2, 0]),
    box(0.38, 0.075, 0.54, C.red, [-0.57, 0.585, 0], undefined, 0.035), mesh(new THREE.PlaneGeometry(0.34, 0.48), lotus, [-0.57, 0.6235, 0], [-Math.PI / 2, 0, 0]), box(0.06, 0.26, 0.5, C.pink, [-0.755, 0.74, 0], [0, 0, 0.12], 0.028),
    box(0.4, 0.018, 0.5, tin, [-0.22, 0.345, 0], [0, 0, -0.12]), mesh(new THREE.PlaneGeometry(0.5, 0.08), floral, [-0.018, 0.345, 0], [0, Math.PI / 2, 0]),
  );
  const wing = new THREE.Shape();
  wing.moveTo(-0.78, 0.36); wing.lineTo(-0.02, 0.3); wing.lineTo(-0.02, 0.36); wing.quadraticCurveTo(-0.33, 0.4, -0.36, 0.64); wing.lineTo(-0.34, 0.8); wing.lineTo(-0.79, 0.8); wing.closePath();
  for (const z of [-1, 1]) {
    fixed.add(mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.014, bevelEnabled: false }), C.red, [0, 0, z * 0.285 - 0.007]));
    fixed.add(mesh(new THREE.PlaneGeometry(0.4, 0.2), pleats, [-0.575, 0.69, z * 0.302], [0, z < 0 ? Math.PI : 0, 0]), mesh(new THREE.PlaneGeometry(0.4, 0.085), floral, [-0.575, 0.46, z * 0.302], [0, z < 0 ? Math.PI : 0, 0]));
    const g = guard(R + 0.03, 0.085, 1.95, 4.55, tin); g.position.set(AXLE, R, z * 0.335); fixed.add(g);
  }

  // hood: shell, closed back, medallion rim, tinsel, crown, curtains, garlands
  fixed.add(mesh(sheet(24, 28, hoodAt), hoodMat));
  const arch = Array.from({ length: 29 }, (_, i) => hoodAt(0, i / 28));
  const flap = new THREE.ShapeGeometry(new THREE.Shape(arch.map(([, y, z]) => new THREE.Vector2(-z, y))));
  { const p = flap.attributes.position, uv = flap.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * 1.55, (p.getY(i) - FOOT) * 1.75); }
  fixed.add(mesh(flap, hoodMat, [BACK + 0.0, 0, 0], [0, -Math.PI / 2, 0]));
  fixed.add(mesh(new THREE.PlaneGeometry(0.58, 0.38), rearMat, [-0.815, 0.56, 0], [0, -Math.PI / 2, 0]), box(0.02, 0.4, 0.6, C.yolk, [-0.8, 0.56, 0], undefined, 0.008));
  const N = 21;
  for (let i = 0; i < N; i++) {
    const [x, y, z] = hoodAt(1, i / (N - 1));
    fixed.add(cyl(0.024, 0.024, 0.016, i % 2 ? C.red : C.yolk, [x + 0.008, y, z], [0, 0, Math.PI / 2], 14), cyl(0.012, 0.012, 0.02, C.white, [x + 0.012, y, z], [0, 0, Math.PI / 2], 10));
  }
  if (detail) for (let i = 0; i < 13; i++) for (const v of [0, 1]) { const [x, y, z] = hoodAt(i / 12, v); fixed.add(mesh(new THREE.ConeGeometry(0.018, 0.05, 6), [C.pink, C.yolk, C.green][i % 3], [x, y - 0.02, z], [Math.PI, 0, 0])); }
  const top = hoodAt(1, 0.5);
  fixed.add(cyl(0.062, 0.062, 0.014, C.yolk, [top[0] - 0.01, top[1] + 0.035, 0], [0, 0, Math.PI / 2], 24), cyl(0.044, 0.044, 0.02, C.pink, [top[0] - 0.008, top[1] + 0.035, 0], [0, 0, Math.PI / 2], 24), ball(0.018, C.white, [top[0] + 0.004, top[1] + 0.035, 0]));
  for (const s of [-1, 1]) {
    const veil = new THREE.Shape([[0, 0], [s * 0.25, -0.1], [s * 0.285, -0.42], [s * 0.2, -0.24]].map(([x, y]) => new THREE.Vector2(x, y)));
    fixed.add(mesh(new THREE.ShapeGeometry(veil), hairPaint(C.pink), [top[0] - 0.05, top[1] - 0.03, 0], [0, -Math.PI / 2, 0]));
  }

  // rider
  const rider = peg('#1f5fbf', 0.5, [0.1, 0.63, 0], 'short', '#1c1512', skin);
  rider.rotation.z = -0.24;
  fixed.add(rider, ring(0.062, 0.024, C.red, [0.18, 0.925, 0], [Math.PI / 2, 0.24, 0]), box(0.022, 0.15, 0.05, C.red, [0.245, 0.86, 0.035], [0, 0, -0.2], 0.008));
  for (const z of [-1, 1]) fixed.add(tube([0.18, 0.88, z * 0.065], [0.385, 0.82, z * 0.18], 0.017, skin), ball(0.026, skin, [0.385, 0.82, z * 0.18]));
  const riders = group(peg(C.white, 0.43, [-0.53, 0.62, 0.125], 'scarf', C.green, SKIN[1]), peg(C.orange, 0.43, [-0.53, 0.62, -0.125], 'short', HAIR[1]));
  fixed.add(riders);

  const root = group(bake(fixed));

  // moving parts
  const wheels = [wheel(), wheel(), wheel()];
  wheels[0].position.set(FRONT, R, 0); wheels[1].position.set(AXLE, R, 0.335); wheels[2].position.set(AXLE, R, -0.335);
  const crank = bake(group(box(0.17, 0.014, 0.012, steel), box(0.05, 0.014, 0.05, black, [0.08, 0, 0.055]), box(0.05, 0.014, 0.05, black, [-0.08, 0, -0.055])));
  crank.position.set(...BB);
  root.add(...wheels, crank);
  const limb = (r: number, c: string) => { const m = mesh(new THREE.CylinderGeometry(r, r * 0.85, 1, 10), c); root.add(m); return m; };
  const legs = [1, -1].map((s) => ({ s, thigh: limb(0.042, C.white), shin: limb(0.021, skin), foot: (() => { const f = box(0.085, 0.03, 0.045, C.orange); root.add(f); return f; })() }));
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const join = (m: THREE.Mesh, ax: number, ay: number, bx: number, by: number, z: number) => {
    va.set(ax, ay, z); vb.set(bx, by, z).sub(va);
    m.scale.y = vb.length();
    m.position.copy(va).addScaledVector(vb, 0.5);
    m.quaternion.setFromUnitVectors(up, vb.normalize());
  };
  function pedal(a: number) {
    crank.rotation.z = a;
    for (const { s, thigh, shin, foot } of legs) {
      const px = BB[0] + Math.cos(a) * 0.08 * s, py = BB[1] + Math.sin(a) * 0.08 * s + 0.03, hx = 0.14, hy = 0.67, T = 0.27, S = 0.27;
      const dx = px - hx, dy = py - hy, d = Math.min(T + S - 0.002, Math.hypot(dx, dy)), bend = Math.acos(clamp((T * T + d * d - S * S) / (2 * T * d), -1, 1)), dir = Math.atan2(dy, dx) + bend;
      const kx = hx + Math.cos(dir) * T, ky = hy + Math.sin(dir) * T;
      join(thigh, hx, hy, kx, ky, s * 0.062);
      join(shin, kx, ky, px, py, s * 0.062);
      foot.position.set(px + 0.018, py - 0.012, s * 0.062);
    }
  }

  // things that swing: handlebar streamers and marigold garlands
  const swing: { g: THREE.Object3D; k: number }[] = [];
  for (const s of [-1, 1]) {
    const tassel = new THREE.Group();
    [C.yolk, '#1f5fbf', C.pink, C.white].forEach((c, i) => tassel.add(tube([0, 0, 0], [(i - 1.5) * 0.022, -0.19 - (i % 2) * 0.03, (i % 2 ? 1 : -1) * 0.012], 0.006, c)));
    const g = bake(tassel); g.position.set(0.41, 0.8, s * 0.19); root.add(g); swing.push({ g, k: 1.3 });
    const chain = new THREE.Group();
    for (let i = 0; i < 12; i++) chain.add(mesh(new THREE.IcosahedronGeometry(0.026, 1), i % 4 === 3 ? C.yolk : C.orange, [Math.sin(i * 0.26) * 0.05, -i * 0.034, 0]));
    const m = bake(chain), at = hoodAt(1, s > 0 ? 0.02 : 0.98); m.position.set(at[0] + 0.03, at[1] + 0.02, at[2]); root.add(m); swing.push({ g: m, k: 0.8 });
  }
  pedal(0.6);

  return {
    root,
    roll(d: number) { for (const w of wheels) w.rotation.z = -d / R; pedal(0.6 - d / R / 2.2); },
    /** t in seconds; lean pushes the hanging parts back when it speeds up. */
    sway(t: number, lean = 0) { swing.forEach(({ g, k }, i) => { g.rotation.z = Math.sin(t * 2.6 + i * 1.7) * 0.07 * k - lean * k; g.rotation.x = Math.sin(t * 1.9 + i) * 0.05 * k; }); },
    repaint(next: string, s: Scheme) {
      applique((hoodTex.image as HTMLCanvasElement).getContext('2d')!, 1024, 1024, s);
      backboard((backTex.image as HTMLCanvasElement).getContext('2d')!, next);
      hoodTex.needsUpdate = backTex.needsUpdate = true;
    },
  };
}
