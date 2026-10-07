import * as THREE from "three";
import type { BuiltModel } from "../stage";
import { PAINT, alongX, at, box, cylinder, materials, pipe } from "../parts";

/**
 * A fly-cutter special purpose machine, after the "Fly Cutter SPM" photo:
 * blue fabricated table on four legs, chrome guide rails, and a travelling
 * four-pillar cutting head with its own hydraulic cylinder and red hoses,
 * over a steel tube being cut to length. The head travels with the tube
 * and chops at the end of each pass; a cable chain runs along the back.
 */
export function buildSpm(): BuiltModel {
  const blue = materials.paint(PAINT.blue);
  const blueDark = materials.paint(0x0f4fb0);
  const chrome = materials.chrome();
  const steel = materials.steel(0.3);
  const red = materials.paint(PAINT.red);
  const black = materials.rubber();

  const root = new THREE.Group();

  // Table frame: top rails, legs with foot plates, lower stretchers.
  const topY = 1.05;
  root.add(
    at(box(3.4, 0.16, 0.14, blue), 0, topY, 0.58),
    at(box(3.4, 0.16, 0.14, blue), 0, topY, -0.58),
    at(box(0.14, 0.16, 1.3, blue), 1.63, topY, 0),
    at(box(0.14, 0.16, 1.3, blue), -1.63, topY, 0),
  );
  for (const x of [-1.5, 1.5]) {
    for (const z of [-0.5, 0.5]) {
      root.add(at(box(0.16, 1.0, 0.16, blue), x, 0.5, z), at(box(0.36, 0.04, 0.36, blueDark, 0.01), x, 0.02, z));
    }
  }
  root.add(at(box(3.0, 0.1, 0.1, blueDark), 0, 0.3, 0.5), at(box(3.0, 0.1, 0.1, blueDark), 0, 0.3, -0.5));

  // Guide rails and the tube being cut.
  for (const z of [-0.3, 0.3]) root.add(at(alongX(cylinder(0.04, 0.04, 3.2, chrome, 24)), 0, topY + 0.14, z));
  root.add(at(alongX(cylinder(0.08, 0.08, 4.2, steel, 32)), 0.3, topY + 0.38, 0));

  // Cable chain along the back rail.
  for (let i = 0; i < 17; i++) root.add(at(box(0.17, 0.12, 0.12, black, 0.02), -1.5 + i * 0.19, topY + 0.15, -0.72));

  // Travelling cutting head.
  const head = new THREE.Group();
  head.add(at(box(0.82, 0.1, 0.78, blue), 0, topY + 0.24, 0));
  for (const x of [-0.29, 0.29]) {
    for (const z of [-0.27, 0.27]) head.add(at(cylinder(0.035, 0.035, 1.0, chrome, 20), x, topY + 0.78, z));
  }
  head.add(
    at(box(0.74, 0.12, 0.66, blue), 0, topY + 1.3, 0),
    at(cylinder(0.15, 0.15, 0.5, blue), 0, topY + 1.61, 0),
    at(cylinder(0.17, 0.17, 0.06, blueDark), 0, topY + 1.88, 0),
  );
  const cutter = new THREE.Group();
  cutter.add(
    at(cylinder(0.06, 0.06, 0.8, chrome, 24), 0, 0.42, 0),
    at(box(0.62, 0.12, 0.52, steel, 0.02), 0, 0, 0),
    at(box(0.5, 0.16, 0.02, materials.darkSteel(), 0.005), 0, -0.13, 0),
  );
  head.add(cutter);
  head.add(
    pipe(
      [
        [0.1, topY + 1.82, 0.12],
        [0.35, topY + 2.25, 0.05],
        [0.2, topY + 1.9, -0.6],
        [0.05, topY + 0.3, -0.72],
      ],
      0.03,
      red,
    ),
    pipe(
      [
        [-0.1, topY + 1.5, 0.12],
        [-0.4, topY + 1.85, 0],
        [-0.25, topY + 1.5, -0.6],
        [-0.1, topY + 0.3, -0.72],
      ],
      0.03,
      red,
    ),
  );
  root.add(head);

  const cutterUp = topY + 0.95;
  const cutterDown = topY + 0.6;

  return {
    object: root,
    update(elapsed) {
      // The head rides along with the tube, chops, and returns for the next length.
      const cycle = 3.6;
      const phase = (elapsed % cycle) / cycle;
      const travel = phase < 0.7 ? phase / 0.7 : 1 - (phase - 0.7) / 0.3;
      head.position.x = -0.8 + travel * 1.6;
      const chop = phase > 0.6 && phase < 0.72 ? Math.sin(((phase - 0.6) / 0.12) * Math.PI) : 0;
      cutter.position.y = cutterUp - chop * (cutterUp - cutterDown);
    },
  };
}
