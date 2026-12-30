// Peg people for the photo booth, for anyone who would rather not use a camera.
import { THREE, C, SKIN, HAIR, makeStage, mesh, group, person, hop, type Hair } from './kit';

export interface Look { clothes: string; hair: Hair; skin: number }
export const WIDTH = 960, HEIGHT = 720;

export function startPortrait() {
  const canvas = document.createElement('canvas'), { renderer, scene, camera, sun } = makeStage(canvas, 24);
  renderer.setPixelRatio(1);
  renderer.setSize(WIDTH, HEIGHT, false);
  camera.aspect = WIDTH / HEIGHT;
  camera.position.set(0, 1.25, 8.2);
  camera.lookAt(0, 0.98, 0);
  camera.updateProjectionMatrix();
  const floor = mesh(new THREE.PlaneGeometry(20, 12), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.22 }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  floor.castShadow = false;
  scene.add(floor);
  sun.position.set(-3, 7, 6);
  let team: { stand: THREE.Group; blink(t: number): void; x: number; size: number }[] = [];
  return {
    canvas,
    dress(looks: Look[]) {
      for (const p of team) { scene.remove(p.stand); p.stand.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); }
      const gap = looks.length > 3 ? 0.98 : 1.15;
      team = looks.map((l, i) => {
        const p = person(l.clothes, l.hair, l.hair === 'scarf' || l.hair === 'cap' ? (l.clothes === C.pink ? C.yolk : C.pink) : HAIR[i % 3], SKIN[l.skin]), stand = group(p.root), x = (i - (looks.length - 1) / 2) * gap;
        scene.add(stand);
        return { stand, blink: p.blink, x, size: [1.75, 1.55, 1.85, 1.45][i] };
      });
    },
    /** pose: 0 smile, 1 jump, 2 squeeze together. k runs 0 to 1 through the pose, 0 while waiting. Returns how far up they are, in pixels. */
    draw(t: number, pose: number, k: number) {
      const j = pose === 1 && k > 0 ? hop(0.475) : hop(0);
      team.forEach((p, i) => {
        const lean = pose === 2 ? k : 0, side = Math.sign(p.x);
        p.blink(k > 0 ? 1 : t);
        p.stand.position.set(p.x * (1 - lean * 0.16), j.y * p.size * 1.1, i % 2 ? -0.15 : 0.1);
        p.stand.scale.setScalar(p.size);
        p.stand.rotation.set(0, -Math.PI / 2 - side * (0.12 + lean * 0.3) + (k ? 0 : Math.sin(t * 0.8 + i * 2) * 0.16), side * lean * 0.12 + (pose === 1 && k ? (i % 2 ? 0.1 : -0.1) : Math.sin(t * 1.4 + i * 2) * 0.02));
      });
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      return (j.y * 1.65 * 1.1 * HEIGHT) / (2 * 8.2 * Math.tan(THREE.MathUtils.degToRad(12)));
    },
  };
}
