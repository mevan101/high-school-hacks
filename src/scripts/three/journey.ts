// Scroll scene 1: the 64 districts as a wooden puzzle, 1,000 students, the ride to Dhaka and the kites over the fair.
import { THREE, C, paint, makeStage, mesh, box, group, peg, tube, bake, canvasTexture, pegGeometry, crowdHead, crowdHair, SKIN, HAIR, tent, clamp, ease, span, type Vec } from './kit';
import { rickshaw } from './rickshaw';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { onTick, track as follow, near, wake } from '../scroll';

export interface Shape { name: string; bn: string; color: number; d: string }
type Pt = [number, number];
const TOP = 0.36; // height of a district piece
// no blues: a blue piece on a blue board looks like missing land
const COLORS = [C.pink, C.green, C.red, C.white, C.orange];
const STOPS = ['Panchagarh', 'Nilphamari', 'Rangpur', 'Bogura', 'Sirajganj', 'Tangail', 'Gazipur', 'Dhaka'];

const toWorld = ([x, y]: Pt): Pt => [(x - 360) / 100, (y - 500) / 100];
const rings = (d: string): Pt[][] => d.split('M').slice(1).map((s) => (s.match(/[\d.]+,[\d.]+/g) ?? []).map((q) => toWorld(q.split(',').map(Number) as Pt)));
const area = (r: Pt[]) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0) / 2);
function inside([x, y]: Pt, r: Pt[]) {
  let hit = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
function edge([x, y]: Pt, r: Pt[]) {
  let best = 9;
  r.forEach(([ax, ay], i) => {
    const [bx, by] = r[(i + 1) % r.length], dx = bx - ax, dy = by - ay;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
    best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t));
  });
  return best;
}
let seed = 64;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

interface View { p: number; t: Vec; d: number; az: number; el: number; s: number; follow?: number }
// t: look-at, d: distance, az/el: degrees, s: how far the subject sits to the right (+) or left (-) of centre
const VIEWS: View[] = [
  { p: 0, t: [0.2, 0, 0.2], d: 20.5, az: -22, el: 49, s: 0.18 },
  { p: 0.05, t: [0.2, 0, 0.2], d: 20.5, az: -19, el: 51, s: 0.18 },
  { p: 0.2, t: [0, 0, 0], d: 22, az: 0, el: 80, s: 0.2 },
  { p: 0.27, t: [0, 0, 0], d: 21.4, az: 4, el: 76, s: 0.2 },
  { p: 0.42, t: [0.2, 0, 0.1], d: 9.5, az: 32, el: 34, s: -0.2 },
  { p: 0.48, t: [0, 0, -1.2], d: 8.6, az: 36, el: 32, s: -0.2 },
  { p: 0.56, t: [0, 0.35, 0], d: 4.5, az: 58, el: 24, s: 0.2, follow: 1 },
  { p: 0.72, t: [0, 0.35, 0], d: 5.2, az: 24, el: 24, s: 0.2, follow: 1 },
  { p: 0.84, t: [0, 1.15, 0], d: 8.2, az: -24, el: 15, s: -0.19, follow: 1 },
  { p: 1, t: [0, 1.15, 0], d: 7.4, az: -62, el: 11, s: -0.19, follow: 1 },
];

export function startJourney(track: HTMLElement, canvas: HTMLCanvasElement, shapes: Shape[], label: (i: number | null, x?: number, y?: number) => void) {
  const { renderer, scene, camera, sun, resize, tune, calm: struggling } = makeStage(canvas, 30);
  const board = new THREE.Group();
  scene.add(board);

  // tray, with painted ripples that drift
  const water = canvasTexture(512, 512, (c) => {
    c.fillStyle = '#2f9fcb';
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = '#58b9dd';
    c.lineWidth = 9;
    c.lineCap = 'round';
    for (const [x, y] of [[60, 70], [300, 40], [190, 190], [420, 230], [70, 330], [310, 370], [180, 470]]) { c.beginPath(); c.arc(x - 26, y, 26, Math.PI * 1.15, Math.PI * 1.85); c.arc(x + 26, y, 26, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
  });
  water.wrapS = water.wrapT = THREE.RepeatWrapping;
  water.repeat.set(6, 7.8);
  const sea = mesh(new THREE.PlaneGeometry(8.16, 10.56), new THREE.MeshStandardMaterial({ map: water, roughness: 0.3 }), [0, -0.022, 0], [-Math.PI / 2, 0, 0]);
  sea.castShadow = false;
  board.add(sea);
  board.add(box(8.6, 0.34, 11, C.white, [0, -0.22, 0], undefined, 0.16), box(8.2, 0.1, 10.6, '#2f9fcb', [0, -0.075, 0], undefined, 0.05));

  // districts
  const polys = shapes.map((s) => rings(s.d));
  const centers: Pt[] = polys.map((p) => {
    const r = p.reduce((a, b) => (area(a) > area(b) ? a : b));
    let best: Pt = r[0], score = -1;
    const xs = r.map((q) => q[0]), ys = r.map((q) => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
      const q: Pt = [x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * j) / 12];
      if (!inside(q, r)) continue;
      const e = edge(q, r);
      if (e > score) { score = e; best = q; }
    }
    return best;
  });
  // all 64 in one draw call; each still moves on its own
  const cuts = polys.map((poly) => {
    const geo = new THREE.ExtrudeGeometry(poly.filter((r) => r.length > 2).map((r) => new THREE.Shape(r.map(([x, y]) => new THREE.Vector2(x, y)))), {
      depth: TOP - 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelOffset: -0.014, bevelSegments: 1, steps: 1,
    });
    geo.rotateX(Math.PI / 2);
    geo.translate(0, TOP - 0.03, 0);
    return geo;
  });
  const pieces = new THREE.BatchedMesh(cuts.length, cuts.reduce((n, g) => n + g.attributes.position.count, 0), 0, new THREE.MeshStandardMaterial({ roughness: 0.36 }));
  pieces.castShadow = pieces.receiveShadow = true;
  pieces.frustumCulled = pieces.perObjectFrustumCulled = pieces.sortObjects = false;
  cuts.forEach((g, i) => { pieces.setColorAt(pieces.addInstance(pieces.addGeometry(g)), new THREE.Color(COLORS[shapes[i].color])); g.dispose(); });
  board.add(pieces);
  const lift = new Float32Array(shapes.length), heights = new Float32Array(shapes.length).fill(-1), slide = new THREE.Matrix4();

  // route and rickshaw
  const path = new THREE.CatmullRomCurve3(STOPS.map((n) => { const [x, z] = centers[shapes.findIndex((s) => s.name === n)]; return new THREE.Vector3(x, TOP, z); }));
  const end = path.points[path.points.length - 1], prev = path.points[path.points.length - 2];
  end.lerp(prev, 1.95 / Math.max(1.95, end.distanceTo(prev)));
  const road = path.getSpacedPoints(160);
  const offRoad = ([x, z]: Pt) => road.every((q) => Math.hypot(q.x - x, q.z - z) > 0.2);

  // 1,000 pegs, spread over every district; 200 of them are finalists
  const COUNT = 1000, home: THREE.Vector3[] = [], owner: number[] = [];
  polys.forEach((poly, i) => {
    const r = poly.reduce((a, b) => (area(a) > area(b) ? a : b)), xs = r.map((q) => q[0]), ys = r.map((q) => q[1]);
    const mine: Pt[] = [], want = i < 40 ? 16 : 15;
    for (let gap = 0.24, tries = 0; mine.length < want; tries++) {
      if (tries > 120) { gap *= 0.9; tries = 0; }
      const q: Pt = [Math.min(...xs) + rand() * (Math.max(...xs) - Math.min(...xs)), Math.min(...ys) + rand() * (Math.max(...ys) - Math.min(...ys))];
      if (inside(q, r) && edge(q, r) > Math.min(0.055, gap * 0.4) && (gap < 0.06 || offRoad(q)) && mine.every((m) => Math.hypot(m[0] - q[0], m[1] - q[1]) > gap)) mine.push(q);
    }
    for (const [x, z] of mine) { home.push(new THREE.Vector3(x, TOP, z)); owner.push(i); }
  });
  const seg = innerWidth < 700 ? 7 : 10;
  const pegs = new THREE.InstancedMesh(pegGeometry(seg), new THREE.MeshStandardMaterial({ roughness: 0.4 }), COUNT);
  const heads = new THREE.InstancedMesh(crowdHead(seg), new THREE.MeshStandardMaterial({ roughness: 0.45, vertexColors: true }), COUNT);
  const hair = new THREE.InstancedMesh(crowdHair(seg), new THREE.MeshStandardMaterial({ roughness: 0.5 }), COUNT);
  heads.instanceMatrix = hair.instanceMatrix = pegs.instanceMatrix; // one set of positions, written and uploaded once
  const crowdParts = [pegs, heads, hair];
  pegs.castShadow = hair.castShadow = true;
  heads.castShadow = false; // the body and hair carry the shadow
  for (const m of crowdParts) m.frustumCulled = false;
  board.add(...crowdParts);
  const baseColor = home.map((_, k) => {
    const under = COLORS[shapes[owner[k]].color];
    const pool = [C.ink, C.yolk, C.white].filter((c) => c !== under);
    return new THREE.Color(pool[k % pool.length]);
  });
  const pinkPeg = new THREE.Color(C.pink), order = home.map(() => rand());
  const scarves = [C.pink, C.teal, C.red, C.yolk].map((c) => new THREE.Color(c)), skins = SKIN.map((c) => new THREE.Color(c)), dark = HAIR.map((c) => new THREE.Color(c));
  home.forEach((_, k) => {
    heads.setColorAt(k, skins[Math.floor(order[k] * 997) % skins.length]);
    hair.setColorAt(k, k % 5 < 2 ? scarves[Math.floor(k / 5 + (k % 5) * 2) % 4] : dark[k % 3]);
  });
  const GREET = -0.98, FINALE = -2.32 + Math.PI * 2; // yaw that faces the camera in the crowd view, and at the fair after one full turn

  const hub = centers[shapes.findIndex((s) => s.name === 'Dhaka')];
  const deckY = TOP + 0.62, seat = new Map<number, THREE.Vector3>();
  {
    const spots: THREE.Vector3[] = [];
    for (let r = 0.5; spots.length < 200; r += 0.133) {
      const n = Math.floor((r * Math.PI * 2) / 0.15);
      for (let i = 0; i < n && spots.length < 200; i++) spots.push(new THREE.Vector3(hub[0] + Math.cos((i / n) * 6.2832 + r * 3) * r, deckY, hub[1] + Math.sin((i / n) * 6.2832 + r * 3) * r));
    }
    // three from every district, and eight more
    let at = 0, k = 0;
    shapes.forEach((_, i) => { const n = i < 40 ? 16 : 15, take = i % 8 === 0 ? 4 : 3; for (let j = 0; j < take; j++) seat.set(at + j, spots[k++]); at += n; });
  }

  // the fair at Dhaka
  const fair = tent(1.62, 0.98);
  fair.position.set(hub[0], deckY, hub[1]);
  const mid = group(box(0.42, 0.2, 0.42, C.teal, [0, 0.1, 0]), box(0.3, 0.02, 0.22, C.ink, [0, 0.215, 0.02]), box(0.3, 0.2, 0.018, C.yolk, [0, 0.31, -0.1], [-0.25, 0, 0]));
  const roof = bake(fair);
  fair.clear();
  fair.add(roof, mid);
  board.add(fair);

  // the ride
  const long = path.getLength();
  const dash = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.022, 0.09, 4, 8).rotateZ(Math.PI / 2), paint(C.ink), 25);
  const o = new THREE.Object3D(), v = new THREE.Vector3(), tan = new THREE.Vector3();
  board.add(dash);
  const { root: rick, roll, sway } = rickshaw();
  board.add(rick);

  // nouka: country boats with patched sails, out in the bay
  const boats = [[C.red, 0.05, 4.2, 0.5], [C.yolk, 2.0, 3.0, 0.42], [C.white, -2.7, 4.3, 0.45]].map(([color, x, z, s]) => {
    const hull = new THREE.Shape();
    hull.moveTo(-0.95, 0.42); hull.quadraticCurveTo(0, -0.3, 0.95, 0.42); hull.quadraticCurveTo(0, 0.1, -0.95, 0.42);
    const wide = new THREE.ExtrudeGeometry(hull, { depth: 0.26, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 16 });
    wide.translate(0, 0, -0.13);
    const sail = new THREE.CylinderGeometry(0.75, 0.6, 0.95, 12, 1, true, -0.62, 1.24);
    sail.translate(0, 0, -0.62);
    const boat = bake(group(mesh(wide, '#7a4320'), tube([0, 0.1, 0], [0, 1.5, 0], 0.022, C.wood), mesh(sail, new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.7 }), [0, 0.95, 0], [0, Math.PI / 2, 0]), peg(C.teal, 0.5, [-0.62, 0.14, 0], 'cap', C.wood)));
    boat.scale.setScalar(s as number);
    board.add(boat);
    return { boat, x: x as number, z: z as number };
  });

  // kites over the finals, as on a Dhaka rooftop in winter
  const KITES = 110;
  const diamond = new THREE.BufferGeometry();
  diamond.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.5, 0, -0.42, 0, 0.05, 0.42, 0, 0.05, -0.42, 0, 0.05, 0, -0.5, 0, 0.42, 0, 0.05], 3));
  diamond.computeVertexNormals();
  const ribbon = new THREE.PlaneGeometry(0.07, 1.1, 1, 8).toNonIndexed();
  { const q = ribbon.attributes.position; for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) + Math.sin(q.getY(i) * 9) * 0.09); }
  ribbon.translate(0, -1.02, 0);
  ribbon.deleteAttribute('uv');
  const kites = new THREE.InstancedMesh(mergeGeometries([diamond, ribbon])!, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 }), KITES);
  kites.frustumCulled = false;
  kites.visible = false;
  const air = Array.from({ length: KITES }, (_, i) => {
    kites.setColorAt(i, new THREE.Color([C.pink, C.yolk, C.white, C.teal, C.red, C.green][i % 6]));
    const a = rand() * 6.283, r = 1.1 + rand() * 4.6;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 2.1 + rand() * 3.6, s: 0.2 + rand() * 0.17, k: rand() };
  });
  board.add(kites);

  // hovering a district in the opening view
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9), tilt = new THREE.Vector2(), aim = new THREE.Vector2();
  let hover = -1, moved = false;
  if (matchMedia('(hover: hover)').matches) {
    track.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
      aim.copy(mouse);
      moved = true;
      wake();
    });
    track.addEventListener('pointerleave', () => { aim.set(0, 0); mouse.set(9, 9); moved = true; wake(); });
  }

  const read = (p: number) => {
    let i = 0;
    while (i < VIEWS.length - 2 && p > VIEWS[i + 1].p) i++;
    const a = VIEWS[i], b = VIEWS[i + 1], k = ease(clamp((p - a.p) / (b.p - a.p)));
    const mix = (x: number, y: number) => x + (y - x) * k;
    return { t: a.t.map((x, n) => mix(x, b.t[n])) as Vec, d: mix(a.d, b.d), az: mix(a.az, b.az), el: mix(a.el, b.el), s: mix(a.s, b.s), follow: mix(a.follow ?? 0, b.follow ?? 0) };
  };

  const at = follow(track);
  let p = at.p, intro = p > 0.04 ? 2.4 : 0, first = true, width = 0, height = 0;
  const upright = matchMedia('(max-aspect-ratio: 9/10)'); // the same test the stylesheet uses to put the words under the picture
  let turnAt = -1, pegsAt = '', rideAt = '', shade = 0;

  function draw(now: number, moving: boolean) {
    const start = 1 - Math.pow(1 - clamp(intro / 1.5), 3);
    const rise = span(p, 0.75, 0.84), go = span(p, 0.52, 0.76), wave = clamp((p - 0.1) / 0.14);

    centers.forEach(([, z], i) => {
      const delay = (z + 5) / 10;
      const drop = clamp(intro * 1.15 - delay * 0.75), settle = 1 - Math.pow(1 - drop, 4);
      const w = wave > 0 && wave < 1 ? Math.max(0, Math.sin(clamp((wave * 1.7 - delay) / 0.7) * Math.PI)) * 0.55 : 0;
      lift[i] += ((hover === i ? 0.32 : 0) - lift[i]) * 0.22;
      if (lift[i] < 0.0005) lift[i] = 0;
      const y = (1 - settle) * 1.5 + w + lift[i];
      if (y === heights[i]) return;
      heights[i] = y;
      pieces.setMatrixAt(i, slide.makeTranslation(0, y, 0));
    });

    const pop = clamp((p - 0.26) / 0.13), turn = clamp((p - 0.43) / 0.06), fly = clamp((p - 0.69) / 0.18);
    // the crowd stands still most of the time, so its thousand matrices are only rebuilt when it moves
    const showRick = span(p, 0.47, 0.53);
    path.getPointAt(go, v);
    const pegsKey = `${pop}|${turn}|${fly}|${rise}|${showRick}|${go}`, crowd = pegsKey !== pegsAt;
    pegsAt = pegsKey;
    if (crowd) for (let k = 0; k < COUNT; k++) {
      const h = home[k], delay = ((h.z + 5) / 10) * 0.6 + order[k] * 0.15;
      let s = clamp((pop - delay * 0.75) / 0.3);
      s = s < 1 ? s * (1 + Math.sin(s * Math.PI) * 0.5) : 1;
      const dest = seat.get(k);
      let size = dest ? 0.24 : 0.2, yaw = GREET + (order[k] - 0.5) * 1.5, jump = 0;
      if (showRick > 0) {
        // everyone turns to watch the rickshaw, and the nearest ones jump as it goes by
        const dx = v.x - h.x, dz = v.z - h.z, far = Math.hypot(dx, dz), watch = showRick * clamp(1.6 - far / 1.6);
        const swing = Math.atan2(-dz, dx) - yaw;
        yaw += Math.atan2(Math.sin(swing), Math.cos(swing)) * watch;
        jump = Math.abs(Math.sin(go * 70 + order[k] * 6)) * 0.07 * showRick * clamp(1.3 - far) * (go < 1 ? 1 : 0);
      }
      if (dest) {
        const f = clamp((fly - order[k] * 0.35) / 0.65), e = ease(f);
        o.position.lerpVectors(h, dest, e);
        o.position.y += Math.sin(f * Math.PI) * (0.6 + order[k] * 1.1);
        o.position.y += jump * (1 - f);
        o.rotation.set(0, yaw + (FINALE + (order[k] - 0.5) * 0.9 - yaw) * e, 0);
        size += Math.sin(turn * Math.PI) * 0.08;
      } else {
        o.position.copy(h);
        o.position.y += jump;
        o.rotation.set(0, yaw, 0);
        if (Math.hypot(h.x - hub[0], h.z - hub[1]) < 1.75) s *= 1 - rise;
      }
      o.scale.setScalar(Math.max(0.0001, s * size));
      o.updateMatrix();
      pegs.setMatrixAt(k, o.matrix);
    }
    if (crowd) pegs.instanceMatrix.needsUpdate = true;
    for (const m of crowdParts) m.visible = pop > 0;
    if (turnAt !== turn) {
      turnAt = turn;
      for (let k = 0; k < COUNT; k++) pegs.setColorAt(k, seat.has(k) ? baseColor[k].clone().lerp(pinkPeg, turn) : baseColor[k]);
      pegs.instanceColor!.needsUpdate = true;
    }

    path.getTangentAt(go, tan);
    rick.position.copy(v);
    rick.position.y += Math.abs(Math.sin(go * long * 5)) * 0.018 * (go < 1 ? 1 : 0);
    rick.rotation.y = Math.atan2(-tan.z, tan.x);
    rick.scale.setScalar(Math.max(0.0001, showRick * 0.86));
    rick.visible = showRick > 0;
    roll((go * long) / 0.86);
    const rideKey = String(showRick), laid = rideKey === rideAt;
    rideAt = rideKey;
    if (!laid) for (let i = 0; i < dash.count; i++) {
      const u = (i + 0.5) / dash.count, on = clamp((showRick * 1.4 - u) * 8);
      path.getPointAt(u, o.position);
      path.getTangentAt(u, tan);
      o.position.y += 0.012;
      o.rotation.set(0, Math.atan2(-tan.z, tan.x), 0);
      o.scale.setScalar(Math.max(0.0001, on));
      o.updateMatrix();
      dash.setMatrixAt(i, o.matrix);
    }
    if (!laid) dash.instanceMatrix.needsUpdate = true;
    dash.visible = showRick > 0;

    fair.visible = rise > 0;
    fair.position.y = deckY - (1 - rise) * 0.9;
    fair.scale.set(0.2 + 0.8 * rise, Math.max(0.001, rise), 0.2 + 0.8 * rise);
    mid.rotation.y = now * 0.0002 + p * 9;

    // life in the background
    const t = now / 1000;
    water.offset.set(t * 0.012, Math.sin(t * 0.3) * 0.03);
    boats.forEach(({ boat, x, z }, i) => {
      const a = t * 0.12 + i * 2.1;
      boat.position.set(x + Math.sin(a) * 0.28, 0.015 + Math.sin(t * 1.7 + i) * 0.012, z + Math.cos(a) * 0.1);
      boat.rotation.set(Math.sin(t * 1.3 + i) * 0.05, 0.15 + (1 - clamp(Math.cos(a) * 3, -1, 1)) * (Math.PI / 2), Math.sin(t * 1.7 + i) * 0.05);
    });
    if (rick.visible) sway(t, clamp((at.goal - at.p) * 5, -0.35, 0.35));
    const soar = clamp((p - 0.83) / 0.17);
    kites.visible = soar > 0;
    if (kites.visible) {
      air.forEach((q, i) => {
        const e = 1 - Math.pow(1 - clamp((soar - q.k * 0.4) / 0.6), 3), w = t * (0.7 + q.k * 0.5) + q.k * 20;
        o.position.set(hub[0] + q.x * (0.25 + 0.75 * e) + Math.sin(w) * 0.16, TOP + 0.3 + q.y * e + Math.sin(w * 1.3) * 0.1, hub[1] + q.z * (0.25 + 0.75 * e));
        o.rotation.set(-0.35 + Math.sin(w * 1.1) * 0.16, camera.rotation.y + Math.sin(w * 0.8) * 0.4, Math.sin(w) * 0.32);
        o.scale.setScalar(Math.max(0.0001, q.s * Math.min(1, e * 3)));
        o.updateMatrix();
        kites.setMatrixAt(i, o.matrix);
      });
      kites.instanceMatrix.needsUpdate = true;
    }

    // camera
    const c = read(p), tall = upright.matches, near2 = c.follow;
    const target = new THREE.Vector3(...c.t);
    const anchor = v.clone().lerp(new THREE.Vector3(hub[0], TOP, hub[1]), span(p, 0.72, 0.84));
    target.addScaledVector(anchor, near2);
    const dist = c.d * (tall ? 2.05 - span(p, 0.28, 0.42) * 0.55 - near2 * 0.12 : Math.max(1, 1.35 / camera.aspect)) * (1.25 - 0.25 * start);
    const calm = 1 - span(p, 0.1, 0.3) * 0.6;
    const az = THREE.MathUtils.degToRad(c.az + tilt.x * 7 * calm - (1 - start) * 40), el = THREE.MathUtils.degToRad(c.el + tilt.y * -4 * calm);
    camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(target);
    // on phones the words sit under the picture, so the subject moves up instead of sideways
    camera.setViewOffset(width, height, tall ? 0 : -c.s * width, tall ? height * (0.01 + 0.145 * span(p, 0.04, 0.16)) : 0, width, height);
    const reach = 7.6 - near2 * 4.2;
    const shadow = sun.shadow.camera;
    shadow.left = shadow.bottom = -reach;
    shadow.right = shadow.top = reach;
    shadow.near = 1;
    shadow.far = 40;
    shadow.updateProjectionMatrix();
    sun.target.position.set(target.x * near2, 0, target.z * near2);
    sun.position.copy(sun.target.position).add(new THREE.Vector3(-7, 13, 5));

    // shadows draw the whole crowd a second time, so a phone that is behind refreshes them every third frame
    if (moving) shade++;
    if (shade && (!moving || !struggling() || shade > 2)) { renderer.shadowMap.needsUpdate = true; shade = 0; }
    renderer.render(scene, camera);
  }

  function pick() {
    moved = false;
    let hit = -1;
    if (p < 0.24 && intro > 1.6 && Math.abs(mouse.x) <= 1) {
      ray.setFromCamera(mouse, camera);
      const [f] = ray.intersectObject(pieces);
      if (f) hit = f.batchId!;
    }
    if (hit !== hover || hit >= 0) {
      hover = hit;
      const r = canvas.getBoundingClientRect();
      label(hit < 0 ? null : hit, ((mouse.x + 1) / 2) * r.width, ((1 - mouse.y) / 2) * r.height);
    }
  }

  onTick((dt, now) => {
    if (!near(track)) return false;
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      resize();
      first = true;
    }
    const wasP = p;
    p = at.p;
    tilt.lerp(aim, 1 - Math.exp(-dt * 5));
    const landing = intro < 2.4;
    intro = p > 0.09 ? 2.4 : Math.min(2.4, intro + dt);
    if (moved || (wasP !== p && hover >= 0)) pick();
    const lifting = centers.some((_, i) => Math.abs(lift[i] - (hover === i ? 0.32 : 0)) > 0.002);
    const busy = landing || wasP !== p || p !== at.goal || lifting || tilt.distanceTo(aim) > 0.002;
    if (busy) tune(dt);
    draw(now, first || landing || wasP !== p || lifting);
    if (first) canvas.classList.add('ready');
    first = false;
    // water, boats and tassels keep moving gently, unless the device is already working hard
    return busy || (struggling() ? false : 'idle');
  });
}
