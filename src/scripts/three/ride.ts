// The rickshaw on a turntable, repainted with the visitor's district and colour. Drag it, or press the button.
import { THREE, C, makeStage, cyl } from './kit';
import { rickshaw, SCHEMES } from './rickshaw';
import { onTick, near, wake } from '../scroll';

export function startRide(canvas: HTMLCanvasElement, name: string, scheme: number) {
  const { renderer, scene, camera, sun, resize, tune, calm } = makeStage(canvas, 26);
  const model = rickshaw(name, SCHEMES[scheme]), table = new THREE.Group();
  table.add(model.root, cyl(1.02, 1.02, 0.08, C.white, [0, -0.045, 0], undefined, 72), cyl(1.06, 1.06, 0.05, C.red, [0, -0.1, 0], undefined, 72));
  scene.add(table);
  camera.position.set(0, 1.75, 4.95);
  camera.lookAt(0, 0.5, 0);
  sun.position.set(2.5, 6, 4);
  const box = sun.shadow.camera;
  box.left = box.bottom = -1.8; box.right = box.top = 1.8;
  box.updateProjectionMatrix();

  let angle = -0.6, goal = -0.6, grabbed: number | null = null, dirty = true, rolled = 0;
  canvas.addEventListener('pointerdown', (e) => { grabbed = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (grabbed === null) return;
    goal += ((e.clientX - grabbed) / canvas.clientWidth) * 4.5;
    grabbed = e.clientX;
    wake();
  });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { grabbed = null; });
  new ResizeObserver(() => { resize(); dirty = true; wake(); }).observe(canvas);
  resize();

  onTick((dt, now) => {
    if (!near(canvas)) return false;
    const gap = goal - angle, turning = Math.abs(gap) > 0.002;
    angle = turning ? angle + gap * (1 - Math.exp(-dt * 7)) : goal;
    if (grabbed === null && !turning) angle = goal += dt * 0.16;
    if (turning) tune(dt);
    rolled += dt * 0.55;
    table.rotation.y = angle;
    model.roll(rolled);
    model.sway(now / 1000, Math.max(-0.3, Math.min(0.3, gap * 0.3)));
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    const busy = turning || dirty;
    dirty = false;
    return busy || (calm() ? false : 'idle');
  });

  return {
    /** Repaints it and swings the painted backboard, where the name is, to the front. */
    paint(next: string, s: number) {
      model.repaint(next, SCHEMES[s]);
      const back = Math.PI / 2 - 0.45, turn = Math.PI * 2;
      goal = back + turn * Math.ceil((angle - back) / turn);
      dirty = true;
      wake();
    },
    turn() { goal += Math.PI / 2; wake(); },
  };
}
