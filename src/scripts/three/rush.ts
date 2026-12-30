// Rickshaw Rush: three lanes, students to pick up, traffic to miss. The road runs along x and comes toward the rickshaw.
import { THREE, C, SKIN, HAIR, makeStage, mesh, box, cyl, ball, ring, tube, group, person, bake, hop, clamp, canvasTexture, art, type Hair } from './kit';
import { rickshaw } from './rickshaw';

export interface Run { students: number; districts: number; bumps: number }
type Kind = 'student' | 'traffic';
interface Thing { g: THREE.Object3D; kind: Kind; lane: number; x: number; live: boolean; taken: number; size: number; length: number }

const LANE = 1.3, FAR = 58, BEHIND = -7, HALF = Math.PI / 2, BUMPS = 3;

/** A Dhaka CNG: green sheet-metal body, canvas roof, grille doors, one wheel in front and two behind. */
function cng() {
  const green = C.green, roof = '#0a5c43';
  const g = group(
    box(1.15, 0.42, 0.86, green, [-0.12, 0.42, 0], undefined, 0.1), box(0.5, 0.4, 0.7, green, [0.55, 0.42, 0], undefined, 0.14),
    box(1.2, 0.12, 0.92, roof, [-0.08, 1.22, 0], undefined, 0.06), box(0.06, 0.5, 0.84, roof, [-0.66, 0.95, 0], undefined, 0.03),
    box(0.03, 0.2, 0.46, C.sky, [-0.695, 1.02, 0], undefined, 0.02), box(0.03, 0.46, 0.66, C.sky, [0.55, 0.92, 0], [0, 0, 0.3], 0.02),
    box(0.03, 0.13, 0.34, C.white, [-0.7, 0.42, 0], undefined, 0.01), box(0.06, 0.07, 0.8, C.ink, [-0.7, 0.24, 0], undefined, 0.02),
  );
  for (const s of [-1, 1]) {
    g.add(box(0.03, 0.09, 0.12, C.red, [-0.7, 0.56, s * 0.32], undefined, 0.01), cyl(0.19, 0.19, 0.12, C.ink, [-0.42, 0.19, s * 0.4], [HALF, 0, 0], 20), cyl(0.09, 0.09, 0.13, C.white, [-0.42, 0.19, s * 0.4], [HALF, 0, 0], 14));
    for (let i = 0; i < 5; i++) g.add(tube([-0.5 + i * 0.19, 0.6, s * 0.42], [-0.5 + i * 0.19, 1.18, s * 0.42], 0.014, C.white));
    g.add(ball(0.07, C.yolk, [0.77, 0.48, s * 0.2]));
  }
  g.add(cyl(0.19, 0.19, 0.1, C.ink, [0.62, 0.19, 0], [HALF, 0, 0], 20));
  return bake(g);
}
function barrier() {
  const stripes = art(512, 96, (c) => { c.fillStyle = C.white; c.fillRect(0, 0, 512, 96); c.fillStyle = C.red; for (let i = -1; i < 6; i++) { c.beginPath(); c.moveTo(i * 100, 96); c.lineTo(i * 100 + 50, 96); c.lineTo(i * 100 + 98, 0); c.lineTo(i * 100 + 48, 0); c.fill(); } });
  const g = new THREE.Group();
  for (const y of [0.34, 0.66]) g.add(box(0.07, 0.22, 1.06, C.white, [0, y, 0], undefined, 0.02), mesh(new THREE.PlaneGeometry(1.04, 0.2), stripes, [-0.037, y, 0], [0, -HALF, 0]));
  for (const s of [-1, 1]) g.add(tube([-0.24, 0, s * 0.42], [0, 0.86, s * 0.42], 0.03, C.ink), tube([0.24, 0, s * 0.42], [0, 0.86, s * 0.42], 0.03, C.ink), ball(0.075, C.orange, [0, 0.9, s * 0.42]));
  return bake(g);
}
/** A vendor's flat cart piled with green coconuts, no horse and nobody to hurt. */
function cart() {
  const g = group(box(1.0, 0.08, 0.9, C.wood, [0, 0.42, 0]), box(0.05, 0.2, 0.9, C.pink, [-0.5, 0.5, 0], undefined, 0.02), box(0.05, 0.2, 0.9, C.pink, [0.5, 0.5, 0], undefined, 0.02));
  for (const s of [-1, 1]) g.add(box(1.0, 0.2, 0.05, C.yolk, [0, 0.5, s * 0.45], undefined, 0.02), ring(0.23, 0.03, C.ink, [0.05, 0.25, s * 0.5]), ring(0.12, 0.012, C.red, [0.05, 0.25, s * 0.5]));
  [[3, 3, 0.58], [2, 2, 0.78], [1, 1, 0.96]].forEach(([a, b, y], k) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) g.add(ball(0.145, k === 1 ? C.green : '#5a9a2d', [(i - (a - 1) / 2) * 0.28, y, (j - (b - 1) / 2) * 0.27])); });
  return bake(g);
}

export function startRush(canvas: HTMLCanvasElement, names: string[], tell: { change(r: Run): void; end(r: Run): void }) {
  const { renderer, scene, camera, sun, resize, tune } = makeStage(canvas, 42);
  const rick = rickshaw(names[0]);
  scene.add(rick.root);

  // ground
  const flat = (w: number, z: number, y: number, color: string) => { const m = mesh(new THREE.PlaneGeometry(90, w), color, [30, y, z], [-HALF, 0, 0]); m.castShadow = false; scene.add(m); return m; };
  flat(60, 0, -0.03, '#57b27f'); flat(LANE * 3 + 1.1, 0, -0.012, C.white); flat(LANE * 3 + 0.7, 0, 0, '#2a4347');
  const o = new THREE.Object3D(), many = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; scene.add(m); return m; };
  const dashes = many(new THREE.BoxGeometry(1.1, 0.01, 0.08), new THREE.MeshBasicMaterial({ color: C.white }), 48);
  // painted blocks for the town; the top face reads one blank corner of the window picture
  const windows = canvasTexture(128, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#39565b'; for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) c.fillRect(14 + x * 37, 22 + y * 46, 24, 28); });
  const blockGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), uv = blockGeo.attributes.uv;
  for (let i = 8; i < 16; i++) uv.setXY(i, 0.01, 0.01);
  const town = many(blockGeo, new THREE.MeshStandardMaterial({ map: windows, roughness: 0.6 }), 36), trunks = many(new THREE.CylinderGeometry(0.07, 0.1, 1, 8).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#8a5a34' }), 24), crowns = many(new THREE.IcosahedronGeometry(0.62, 2), new THREE.MeshStandardMaterial({ color: '#0f7a4f', roughness: 0.7 }), 24);
  const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
  const paints = [C.pink, C.yolk, C.white, C.orange, C.teal, C.red].map((c) => new THREE.Color(c));
  for (let i = 0; i < town.count; i++) town.setColorAt(i, paints[Math.floor(rnd(i) * 6)]);

  // a cloth gate over the road names each district you reach
  const banner = canvasTexture(1024, 220, () => {}), sign = new THREE.MeshBasicMaterial({ map: banner, side: THREE.DoubleSide }), gate = group(mesh(new THREE.PlaneGeometry(5.4, 1.16), sign, [0, 3.3, 0], [0, -HALF, 0]));
  for (const s of [-1, 1]) gate.add(tube([0, 0, s * 2.7], [0, 4.1, s * 2.7], 0.08, C.yolk), ball(0.15, C.pink, [0, 4.2, s * 2.7]));
  scene.add(gate);
  const paintGate = (name: string) => {
    const c = (banner.image as HTMLCanvasElement).getContext('2d')!;
    c.fillStyle = C.red; c.fillRect(0, 0, 1024, 220);
    c.strokeStyle = C.yolk; c.lineWidth = 22; c.strokeRect(0, 0, 1024, 220);
    c.fillStyle = C.white; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 128px "Anek Bangla Variable", sans-serif';
    c.fillText(name, 512, 122);
    banner.needsUpdate = true;
  };

  // everything on the road comes from a small pool
  const looks: [string, Hair, string, string][] = [[C.pink, 'scarf', C.yolk, SKIN[1]], [C.yolk, 'short', HAIR[0], SKIN[2]], [C.white, 'bun', HAIR[1], SKIN[0]], [C.orange, 'cap', C.pink, SKIN[1]], [C.sky, 'bob', HAIR[2], SKIN[2]], [C.pink, 'short', HAIR[1], SKIN[3]], [C.yolk, 'scarf', C.red, SKIN[0]], [C.white, 'cap', C.red, SKIN[2]]];
  const pool: Thing[] = looks.map(([a, b, c, d]) => ({ g: group(person(a, b, c, d).root), kind: 'student', lane: 0, x: 0, live: false, taken: -1, size: 0.95, length: 0.55 }));
  for (const make of [cng, barrier, cart]) { const one = make(); for (let i = 0; i < 5; i++) pool.push({ g: i ? one.clone() : one, kind: 'traffic', lane: 0, x: 0, live: false, taken: -1, size: make === cng ? 1.12 : 1, length: make === barrier ? 0.35 : 0.8 }); }
  for (const t of pool) { t.g.visible = false; scene.add(t.g); }

  const s = sun.shadow.camera;
  s.left = -7; s.right = 7; s.top = 12; s.bottom = -6; s.near = 1; s.far = 40;
  s.updateProjectionMatrix();
  sun.position.set(-5, 13, -6);
  sun.target.position.set(4, 0, 0);

  let run: Run = { students: 0, districts: 0, bumps: BUMPS };
  let state: 'ready' | 'playing' | 'paused' | 'over' = 'ready', frame = 0, last = 0, clock = 0;
  let lane = 1, z = 0, gone = 0, speed = 0, safe = 0, open = 1, nextRow = 0, gateX = 40, hurt = -9, route: string[] = [];

  function lay() {
    for (let i = 0; i < dashes.count; i++) dashes.setMatrixAt(i, new THREE.Matrix4().makeTranslation(BEHIND + (((i >> 1) * 2.6 - gone) % 62.4 + 62.4) % 62.4, 0.008, (i % 2 ? 0.5 : -0.5) * LANE));
    const along = (i: number, step: number, span: number) => BEHIND + (((i * step - gone) % span) + span) % span, rise = (x: number) => clamp((FAR - x) / 9, 0.001);
    for (let i = 0; i < town.count; i++) {
      const x = along(i >> 1, 3.7, 66.6), side = i % 2 ? 1 : -1, w = 2.2 + rnd(i + 50) * 1.2;
      o.position.set(x, 0, side * (6.2 + rnd(i + 90) * 1.6)); o.rotation.set(0, 0, 0); o.scale.set(w, (2 + rnd(i + 20) * 3.6) * rise(x), 2.6); o.updateMatrix(); town.setMatrixAt(i, o.matrix);
    }
    for (let i = 0; i < trunks.count; i++) {
      const x = along(i >> 1, 5.5, 66), side = i % 2 ? 1 : -1, h = 0.9 + rnd(i + 7) * 0.6, k = rise(x);
      o.position.set(x + rnd(i) * 1.5, 0, side * 3.5); o.scale.set(k, h * k, k); o.updateMatrix(); trunks.setMatrixAt(i, o.matrix);
      o.position.y = (h + 0.3) * k; o.scale.setScalar(k * (0.85 + rnd(i + 3) * 0.4)); o.updateMatrix(); crowns.setMatrixAt(i, o.matrix);
    }
    for (const m of [dashes, town, trunks, crowns]) m.instanceMatrix.needsUpdate = true;
  }
  function put(kind: Kind, at: number, x: number) {
    const free = pool.filter((t) => !t.live && t.kind === kind);
    const t = free[Math.floor(Math.random() * free.length)];
    if (t) { t.live = true; t.taken = -1; t.lane = at; t.x = x; t.g.visible = true; }
  }
  /** One row of traffic. The open lane is never more than one step from the last one, so there is always a way through. */
  function row(x: number) {
    open = clamp(open + Math.floor(Math.random() * 3) - 1, 0, 2);
    const others = [0, 1, 2].filter((l) => l !== open), hard = gone > 70 && Math.random() < 0.5;
    if (hard) others.forEach((l) => put('traffic', l, x)); else put('traffic', others[Math.floor(Math.random() * 2)], x);
    if (Math.random() < 0.8) put('student', open, x + (Math.random() < 0.5 ? 0 : 3.4));
    nextRow = x + Math.max(7.5, 10.5 - gone / 250) + speed * 0.12;
  }
  function draw() {
    const t = clock, j = clamp((t - hurt) / 0.9), wobble = j < 1 ? Math.sin(j * 22) * (1 - j) : 0;
    rick.root.position.set(0, Math.abs(Math.sin(gone * 2.2)) * 0.02, z);
    rick.root.rotation.set(wobble * 0.22, clamp((z - (lane - 1) * LANE) * 0.34, -0.4, 0.4), 0);
    rick.roll(gone);
    rick.sway(t, clamp(speed * 0.02, 0, 0.3));
    for (const p of pool) if (p.live) {
      const near = clamp((FAR - p.x) / 6, 0.001), side = (p.lane - 1) * LANE;
      if (p.taken >= 0) { const k = clamp((t - p.taken) / 0.38); p.g.position.set(-0.45 * k, Math.sin(k * Math.PI) * 1.1 + 0.5 * k, side + (z - side) * k); p.g.scale.setScalar(p.size * (1 - 0.75 * k)); if (k >= 1) { p.live = p.g.visible = false; } }
      else { const h = p.kind === 'student' ? hop(((t + p.lane) % 1.1) / 0.8) : { y: 0, squash: 1 }; p.g.position.set(p.x, h.y * 0.7, side); p.g.rotation.y = p.kind === 'student' ? Math.PI : 0; p.g.scale.setScalar(p.size * near); }
    }
    gate.position.x = gateX;
    gate.visible = gateX < FAR;
    gate.scale.y = clamp((FAR - gateX) / 8, 0.001);
    const tall = camera.aspect < 1;
    camera.position.set(tall ? -5.4 : -4.3, tall ? 4.1 : 3.0, z * 0.45);
    camera.lookAt(tall ? 2.6 : 3.4, 0.35, z * 0.3);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function step(now: number) {
    frame = 0;
    if (state !== 'playing') return;
    // a stall never moves the road further than a player could react to
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock += dt;
    tune(dt);
    const top = 7.5 + Math.min(8.5, gone / 45);
    speed += (top - speed) * (1 - Math.exp(-dt * 1.6));
    const by = speed * dt;
    gone += by;
    z += ((lane - 1) * LANE - z) * (1 - Math.exp(-dt * 13));
    for (const p of pool) if (p.live && p.taken < 0) {
      const was = p.x;
      p.x -= by;
      const reach = p.length + (p.kind === 'student' ? 0.7 : 0.55), hit = p.x < reach && was > -reach && Math.abs((p.lane - 1) * LANE - z) < 0.72;
      if (hit && p.kind === 'student') { p.taken = clock; run.students++; tell.change({ ...run }); }
      else if (hit && clock > safe) {
        hurt = clock; safe = clock + 1.5; speed *= 0.35; run.bumps--;
        tell.change({ ...run });
        if (run.bumps <= 0) { state = 'over'; draw(); tell.end({ ...run }); return; }
      } else if (p.x < -3.4) p.live = p.g.visible = false;
    }
    nextRow -= by;
    if (nextRow < FAR - 4) row(Math.max(nextRow, FAR - 6));
    const before = gateX;
    gateX -= by;
    if (before > 0 && gateX <= 0) { run.districts++; tell.change({ ...run }); }
    if (gateX < BEHIND) { gateX = 78; paintGate(route[run.districts % route.length]); }
    lay();
    draw();
    frame = requestAnimationFrame(step);
  }
  const go = () => { state = 'playing'; last = performance.now(); frame ||= requestAnimationFrame(step); };

  const still = () => { resize(); lay(); draw(); };
  new ResizeObserver(() => { if (canvas.clientWidth) still(); }).observe(canvas);
  paintGate(names[0]);
  gateX = 15;
  put('student', 1, 6); put('traffic', 2, 9); put('student', 0, 12); put('traffic', 0, 20);
  document.fonts.load('800 128px "Anek Bangla Variable"', names[0]).then(() => { rick.repaint(names[0], { hood: C.red, petal: C.pink, trim: C.yolk }); paintGate(names[0]); if (state === 'ready') still(); });
  still();

  return {
    start() {
      for (const p of pool) p.live = p.g.visible = false;
      run = { students: 0, districts: 0, bumps: BUMPS };
      route = [...names].sort(() => Math.random() - 0.5);
      lane = open = 1; z = gone = speed = clock = safe = 0; hurt = -9; gateX = 46; nextRow = 20;
      paintGate(route[0]);
      while (nextRow < FAR - 6) row(nextRow);
      tell.change({ ...run });
      go();
    },
    steer(by: number) { if (state === 'playing') lane = clamp(lane + by, 0, 2); },
    pause() { if (state !== 'playing') return false; state = 'paused'; cancelAnimationFrame(frame); frame = 0; return true; },
    resume() { if (state === 'paused') go(); },
    get playing() { return state === 'playing'; },
  };
}
