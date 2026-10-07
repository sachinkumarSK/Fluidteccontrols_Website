import * as THREE from "three";
import type { BuiltModel } from "../stage";
import { PAINT, alongX, alongZ, at, box, cylinder, hex, materials } from "../parts";

/**
 * A hydraulic manifold block, after the "Hydraulic Manifold Block" and
 * "Cartridge Valve Manifolds" photos: a machined steel block drilled with
 * ports of several sizes, three blue CETOP solenoid valves bolted on top
 * (black coils, grey DIN connectors with indicator LEDs) and a cartridge
 * relief valve with an adjusting knob in the side. The valve LEDs light in
 * sequence as the valves switch.
 */
export function buildManifold(): BuiltModel {
  const steel = materials.steel(0.22, 0xb4bac2);
  const portDark = materials.plastic(0x0d0f12);
  const chrome = materials.chrome();
  const blue = materials.paint(PAINT.blue);
  const blueDark = materials.paint(0x0f4fb0);
  const black = materials.rubber();
  const grey = materials.plastic(0x4b5563);

  const root = new THREE.Group();
  const width = 2.6;
  const height = 0.95;
  const depth = 1.35;
  root.add(at(box(width, height, depth, steel, 0.04), 0, height / 2, 0));

  // A drilled port: dark bore with a bright chamfer ring, facing out of the block.
  const port = (radius: number) => {
    const group = new THREE.Group();
    group.add(
      at(alongZ(cylinder(radius, radius, 0.02, portDark, 32)), 0, 0, 0.006),
      at(new THREE.Mesh(new THREE.TorusGeometry(radius + 0.012, 0.012, 10, 40), chrome), 0, 0, 0.004),
    );
    return group;
  };

  // Front face ports.
  const front: [number, number, number][] = [
    [-0.9, 0.5, 0.13],
    [-0.45, 0.3, 0.08],
    [-0.1, 0.6, 0.06],
    [0.35, 0.42, 0.13],
    [0.85, 0.62, 0.08],
    [0.9, 0.25, 0.05],
    [-1.05, 0.2, 0.05],
  ];
  for (const [x, y, r] of front) root.add(at(port(r), x, y, depth / 2));
  // Ports on the left end face.
  for (const [z, y, r] of [
    [-0.3, 0.5, 0.12],
    [0.3, 0.5, 0.08],
  ] as const) {
    const p = port(r);
    p.rotation.y = -Math.PI / 2;
    root.add(at(p, -width / 2, y, z));
  }

  // Three CETOP solenoid valves on top.
  const leds: THREE.MeshStandardMaterial[] = [];
  for (const x of [-0.75, 0, 0.75]) {
    const valve = new THREE.Group();
    valve.add(at(box(0.46, 0.04, 0.88, blueDark, 0.01), 0, 0.02, 0), at(box(0.42, 0.36, 0.8, blue, 0.03), 0, 0.22, 0));
    for (const side of [-1, 1]) {
      const led = materials.led(0xf27a2a);
      leds.push(led);
      valve.add(
        at(alongZ(cylinder(0.14, 0.14, 0.26, black, 36)), 0, 0.24, side * 0.53),
        at(alongZ(hex(0.06, 0.06, chrome)), 0, 0.24, side * 0.69),
        at(box(0.18, 0.2, 0.16, grey, 0.02), 0, 0.46, side * 0.53),
        at(cylinder(0.025, 0.025, 0.03, led, 12), 0, 0.57, side * 0.53),
      );
    }
    for (const bx of [-0.15, 0.15]) {
      for (const bz of [-0.3, 0.3]) valve.add(at(hex(0.035, 0.04, chrome), bx, 0.42, bz));
    }
    root.add(at(valve, x, height, 0));
  }

  // Cartridge relief valve in the right end face.
  const cartridge = new THREE.Group();
  cartridge.add(
    at(alongX(hex(0.12, 0.14, chrome)), 0.07, 0, 0),
    at(alongX(cylinder(0.08, 0.08, 0.22, chrome)), 0.25, 0, 0),
    at(alongX(cylinder(0.1, 0.1, 0.14, black)), 0.42, 0, 0),
  );
  root.add(at(cartridge, width / 2, 0.45, 0.2));

  return {
    object: root,
    update(elapsed) {
      // One coil energised at a time, stepping along the valve bank.
      const active = Math.floor(elapsed * 1.2) % leds.length;
      leds.forEach((led, i) => (led.emissiveIntensity = i === active ? 3 : 0.15));
    },
  };
}
