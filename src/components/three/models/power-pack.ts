import * as THREE from "three";
import type { BuiltModel } from "../stage";
import { PAINT, alongX, alongZ, at, box, cylinder, gauge, hex, materials, pipe } from "../parts";

/**
 * A standard hydraulic power pack, after the "Standard Power Packs" photo:
 * blue oil tank on skid feet, vertical electric motor on a bell housing,
 * a valve stack of blue solenoid valves on a manifold, an orange gauge
 * panel with two pressure gauges, filler breather, level gauge and
 * nameplate. The gauge needles track a pulsing system pressure and the
 * motor hums with a slight vibration.
 */
export function buildPowerPack(): BuiltModel {
  const blue = materials.paint(PAINT.blue);
  const blueDark = materials.paint(0x0f4fb0);
  const orange = materials.paint(0xf05a23);
  const red = materials.paint(PAINT.red);
  const steel = materials.steel(0.32);
  const chrome = materials.chrome();
  const rubber = materials.rubber();

  const root = new THREE.Group();

  // Tank on two skid channels.
  const tankTop = 1.32;
  root.add(
    at(box(2.4, 1.05, 1.4, blue, 0.05), 0, 0.72, 0),
    at(box(2.6, 0.08, 1.56, blueDark, 0.02), 0, tankTop, 0),
    at(box(2.55, 0.16, 0.2, blueDark, 0.02), 0, 0.12, 0.58),
    at(box(2.55, 0.16, 0.2, blueDark, 0.02), 0, 0.12, -0.58),
  );
  for (const x of [-1.15, 1.15]) {
    for (const z of [-0.58, 0.58]) root.add(at(box(0.32, 0.06, 0.3, blueDark, 0.01), x, 0.02, z));
  }

  // Nameplate and sight-glass level gauge on the front face.
  root.add(at(box(0.62, 0.15, 0.02, red, 0.01), -0.45, 0.98, 0.71));
  const sight = new THREE.Group();
  sight.add(
    at(box(0.1, 0.42, 0.04, chrome, 0.01), 0, 0, 0),
    at(box(0.05, 0.3, 0.05, materials.led(0x3aa0ff), 0.01), 0, 0, 0.005),
  );
  root.add(at(sight, 0.95, 0.75, 0.71));

  // Motor: bell housing, finned body, fan cowl and terminal box, sized to
  // the tank as in the photo.
  const motor = new THREE.Group();
  motor.add(
    at(cylinder(0.27, 0.3, 0.3, blueDark), 0, 0.15, 0),
    at(cylinder(0.34, 0.34, 0.62, blue, 48), 0, 0.61, 0),
    at(cylinder(0.35, 0.34, 0.2, blueDark, 48), 0, 1.02, 0),
    at(cylinder(0.1, 0.1, 0.04, rubber), 0, 1.14, 0),
    at(box(0.24, 0.2, 0.22, blue, 0.03), 0.36, 0.72, 0),
  );
  for (let i = 0; i < 7; i++) motor.add(at(cylinder(0.37, 0.37, 0.022, blue, 48), 0, 0.38 + i * 0.075, 0));
  motor.position.set(-0.68, tankTop + 0.04, -0.05);
  root.add(motor);

  // Manifold with two solenoid valves and a relief valve.
  const valves = new THREE.Group();
  valves.add(at(box(0.85, 0.28, 0.5, steel, 0.02), 0, 0.14, 0));
  const leds: THREE.MeshStandardMaterial[] = [];
  for (const x of [-0.2, 0.2]) {
    const led = materials.led(0x22c55e);
    leds.push(led);
    valves.add(
      at(box(0.26, 0.28, 0.44, blue, 0.02), x, 0.42, 0),
      at(alongZ(cylinder(0.1, 0.1, 0.22, rubber)), x, 0.45, 0.33),
      at(alongZ(cylinder(0.1, 0.1, 0.22, rubber)), x, 0.45, -0.33),
      at(box(0.15, 0.16, 0.12, materials.plastic(0x4b5563), 0.02), x, 0.62, 0.33),
      at(cylinder(0.025, 0.025, 0.03, led, 12), x, 0.71, 0.33),
    );
  }
  valves.add(
    at(alongX(hex(0.08, 0.12, chrome)), 0.48, 0.14, 0),
    at(alongX(cylinder(0.07, 0.07, 0.16, rubber)), 0.6, 0.14, 0),
  );
  valves.position.set(0.45, tankTop + 0.04, -0.2);
  root.add(valves);

  // Gauge panel standing at the front right, two gauges facing forward.
  const panel = new THREE.Group();
  panel.add(at(box(0.08, 0.5, 0.08, steel, 0.01), 0, 0.25, 0), at(box(0.82, 0.5, 0.06, orange, 0.02), 0, 0.72, 0));
  const leftGauge = gauge(0.17);
  const rightGauge = gauge(0.17);
  panel.add(at(leftGauge.object, -0.2, 0.72, 0.06), at(rightGauge.object, 0.2, 0.72, 0.06));
  panel.position.set(0.62, tankTop + 0.04, 0.55);
  root.add(panel);

  // Filler breather and the pressure line from pump to manifold.
  root.add(
    at(cylinder(0.11, 0.13, 0.14, rubber), -0.05, tankTop + 0.1, 0.45),
    at(cylinder(0.06, 0.06, 0.05, chrome), -0.05, tankTop + 0.19, 0.45),
    pipe(
      [
        [-0.42, tankTop + 0.2, -0.05],
        [-0.15, tankTop + 0.45, -0.25],
        [0.05, tankTop + 0.25, -0.35],
      ],
      0.035,
      chrome,
    ),
  );

  return {
    object: root,
    update(elapsed) {
      // Pressure builds and relaxes with each machine cycle.
      const pressure = 0.55 + Math.sin(elapsed * 1.6) * 0.2 + Math.sin(elapsed * 7) * 0.02;
      leftGauge.setReading(pressure);
      rightGauge.setReading(pressure * 0.8 + 0.05);
      motor.position.x = -0.68 + Math.sin(elapsed * 90) * 0.002;
      const on = Math.sin(elapsed * 1.6) > 0;
      leds[0].emissiveIntensity = on ? 2.4 : 0.2;
      leds[1].emissiveIntensity = on ? 0.2 : 2.4;
    },
  };
}
