import * as THREE from "three";
import type { BuiltModel } from "../stage";
import { PAINT, alongX, at, box, cylinder, materials, pipe, stripeTexture } from "../parts";

/** Seconds for one press stroke, down and back up. */
const STROKE_SECONDS = 4.5;

/**
 * An H-frame hydraulic press, after the "H-Frame Presses" photo: green
 * fabricated frame (bed, two side columns, top crown), main cylinder on the
 * crown, a ram with yellow-and-black safety stripes riding on chrome guides,
 * a T-slot bolster, red pressure lines and a control box. The ram presses
 * down, dwells, and returns.
 */
export function buildPress(): BuiltModel {
  const green = materials.paint(PAINT.green);
  const greenDark = materials.paint(0x2f8a49);
  const steel = materials.steel(0.38);
  const chrome = materials.chrome();
  const red = materials.paint(PAINT.red);
  const stripes = materials.textured(stripeTexture(7), 0.5);

  const root = new THREE.Group();

  // Bed with a T-slot bolster plate.
  root.add(at(box(2.6, 0.75, 1.4, green, 0.04), 0, 0.375, 0), at(box(1.9, 0.12, 1.15, steel, 0.02), 0, 0.81, 0));
  for (const z of [-0.32, 0, 0.32]) root.add(at(box(1.9, 0.02, 0.1, materials.darkSteel(), 0.005), 0, 0.875, z));

  // Side columns and top crown.
  const columnHeight = 3.1;
  for (const x of [-1.12, 1.12]) {
    root.add(at(box(0.36, columnHeight, 1.25, green, 0.04), x, 0.75 + columnHeight / 2, 0));
    // Chrome guide strips the ram slides on.
    root.add(at(box(0.05, columnHeight - 0.4, 0.14, chrome, 0.01), x * 0.86, 0.75 + columnHeight / 2, 0));
  }
  const crownY = 0.75 + columnHeight + 0.3;
  root.add(at(box(2.6, 0.6, 1.4, green, 0.04), 0, crownY, 0));

  // Main cylinder standing on the crown.
  root.add(
    at(box(0.95, 0.16, 0.95, greenDark, 0.02), 0, crownY + 0.38, 0),
    at(cylinder(0.38, 0.38, 0.95, green, 48), 0, crownY + 0.93, 0),
    at(box(0.9, 0.14, 0.9, greenDark, 0.02), 0, crownY + 1.47, 0),
  );

  // Ram: platen, stripe plate on the front, and the piston rod up into the crown.
  const ram = new THREE.Group();
  const stripePlate = at(box(1.7, 0.36, 0.02, stripes, 0.005), 0, 0, 0.535);
  ram.add(at(box(1.75, 0.46, 1.05, greenDark, 0.03), 0, 0, 0), stripePlate, at(cylinder(0.17, 0.17, 2.6, chrome, 40), 0, 1.53, 0));
  root.add(ram);
  // The rod is long enough to stay inside the crown at the bottom of the
  // stroke and short enough to stay inside the cylinder at the top.
  const ramTop = 2.85;
  const ramBottom = 1.25; // just above the bolster

  // Red pressure lines from the cylinder down the right column, and a control box.
  root.add(
    pipe(
      [
        [0.3, crownY + 1.2, 0.3],
        [0.95, crownY + 1.0, 0.4],
        [1.38, crownY + 0.2, 0.45],
        [1.38, 1.0, 0.45],
      ],
      0.035,
      red,
    ),
    pipe(
      [
        [0.3, crownY + 0.6, -0.3],
        [0.95, crownY + 0.6, -0.4],
        [1.38, crownY, -0.45],
        [1.38, 1.0, -0.45],
      ],
      0.035,
      red,
    ),
  );
  const controlBox = new THREE.Group();
  controlBox.add(
    at(box(0.42, 0.55, 0.2, materials.plastic(0xc9ccd1), 0.02), 0, 0, 0),
    at(alongX(cylinder(0.045, 0.045, 0.05, materials.led(0x22c55e))), 0.235, 0.1, 0),
    at(alongX(cylinder(0.045, 0.045, 0.05, materials.led(0xef4444))), 0.235, -0.05, 0),
  );
  root.add(at(controlBox, -1.55, 2.1, 0.25));

  return {
    object: root,
    update(elapsed) {
      // Fast approach, slow press, short dwell, return.
      const phase = (elapsed % STROKE_SECONDS) / STROKE_SECONDS;
      const travel =
        phase < 0.45 ? (1 - Math.cos((phase / 0.45) * Math.PI)) / 2 : phase < 0.6 ? 1 : 1 - (phase - 0.6) / 0.4;
      const eased = travel * travel * (3 - 2 * travel);
      ram.position.y = ramTop - eased * (ramTop - ramBottom);
    },
  };
}
