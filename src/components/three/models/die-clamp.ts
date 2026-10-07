import * as THREE from "three";
import type { BuiltModel } from "../stage";
import { at, box, cylinder, materials, pipe } from "../parts";

/** Seconds for one full die change: unclamp, roll out, roll back, clamp. */
const CYCLE_SECONDS = 7;

/**
 * A quick die change set-up, after the "Hydraulic Die Clamp" and "Die
 * Lifter" photos: a machined press bed with two ball-roller die lifter
 * bars, a die resting on them, and four hydraulic die clamps (black bodies,
 * chrome heads) holding its edges, fed by hoses from a manifold. The clamps
 * release, the die rolls out on the balls and back, and the clamps lock.
 */
export function buildDieClamp(): BuiltModel {
  const bedSteel = materials.steel(0.55, 0x8d949e);
  const dieSteel = materials.steel(0.32, 0x7f8b99);
  const chrome = materials.chrome();
  const black = materials.rubber();
  const blackOxide = materials.darkSteel();

  const root = new THREE.Group();

  // Press bed and two roller bars set into it.
  root.add(at(box(3.6, 0.3, 2.5, bedSteel, 0.02), 0, 0.15, 0));
  const ballTop = 0.43;
  for (const z of [-0.42, 0.42]) {
    root.add(at(box(3.4, 0.07, 0.22, blackOxide, 0.01), 0, 0.33, z));
    for (let i = 0; i < 16; i++) {
      root.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 14), chrome), -1.5 + i * 0.2, ballTop - 0.065, z));
    }
  }

  // The die, with lifting eye bolts.
  const die = new THREE.Group();
  die.add(at(box(1.7, 0.7, 1.3, dieSteel, 0.03), 0, 0.35, 0));
  for (const x of [-0.55, 0.55]) {
    die.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 12, 32), chrome), x, 0.82, 0));
  }
  die.position.y = ballTop;
  root.add(die);
  const dieTop = ballTop + 0.7;

  // Four clamps: body fixed to the bed, chrome head (neck and arm) rises and falls.
  const heads: THREE.Group[] = [];
  for (const x of [-0.5, 0.5]) {
    for (const side of [-1, 1]) {
      const z = side * 0.98;
      root.add(at(cylinder(0.24, 0.24, 0.44, black, 40), x, 0.52, z));
      const head = new THREE.Group();
      head.add(
        at(cylinder(0.1, 0.1, 0.7, chrome, 32), 0, -0.3, 0),
        // Arm reaches inward over the die edge.
        at(box(0.4, 0.14, 0.62, chrome, 0.03), 0, 0.07, -side * 0.17),
      );
      head.position.set(x, dieTop, z);
      heads.push(head);
      root.add(head);
    }
  }

  // Hoses from a corner manifold to the clamps on the near side.
  root.add(at(box(0.4, 0.22, 0.3, blackOxide, 0.02), 1.45, 0.41, 0.95));
  for (const x of [-0.5, 0.5]) {
    root.add(
      pipe(
        [
          [1.3, 0.45, 1.0],
          [(x + 1.3) / 2, 0.38, 1.25],
          [x + 0.12, 0.5, 1.2],
        ],
        0.03,
        black,
      ),
    );
  }

  const ease = (t: number) => t * t * (3 - 2 * t);

  return {
    object: root,
    update(elapsed) {
      const phase = (elapsed % CYCLE_SECONDS) / CYCLE_SECONDS;
      // 0–0.15 unclamp, 0.15–0.45 roll out, 0.45–0.75 roll back, 0.75–0.9 clamp, then hold.
      const lift =
        phase < 0.15 ? ease(phase / 0.15) : phase < 0.75 ? 1 : phase < 0.9 ? 1 - ease((phase - 0.75) / 0.15) : 0;
      const roll = phase < 0.15 ? 0 : phase < 0.45 ? ease((phase - 0.15) / 0.3) : phase < 0.75 ? 1 - ease((phase - 0.45) / 0.3) : 0;
      heads.forEach((head) => (head.position.y = dieTop + lift * 0.2));
      die.position.x = roll * 0.9;
    },
  };
}
