import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { BuiltModel } from "../stage";

/** Seconds for one full extend-and-retract stroke of the piston rod. */
const STROKE_SECONDS = 6;

/**
 * A tie-rod hydraulic cylinder built from primitives, like the ones in the
 * product photos: painted blue barrel, square end flanges, four chrome tie
 * rods with hex nuts, a chrome piston rod with an eye end, a clevis mount at
 * the back, and orange ports and nameplate. The rod strokes in and out.
 *
 * The cylinder's axis runs along X; the whole assembly is tilted to a
 * three-quarter view. `color` is the barrel paint (blue by default; the
 * tie-rod cylinders in the catalog photos are mint green).
 */
export function buildCylinder(color = 0x1463d6): BuiltModel {
  const paint = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.35,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  const paintDark = paint.clone();
  paintDark.color.multiplyScalar(0.8);
  const chrome = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x8b929c, metalness: 1, roughness: 0.3 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.65 });
  const accent = new THREE.MeshPhysicalMaterial({
    color: 0xf27a2a,
    metalness: 0.25,
    roughness: 0.35,
    clearcoat: 1,
    emissive: 0x3a1200,
    emissiveIntensity: 0.6,
  });

  const along = (mesh: THREE.Mesh) => {
    mesh.rotation.z = Math.PI / 2; // cylinder geometry stands on Y; lay it along X
    return mesh;
  };

  const body = new THREE.Group();
  const length = 3.2;
  const radius = 0.62;
  const flangeSize = 1.5;
  const flangeThickness = 0.42;
  const headX = length / 2 - flangeThickness / 2;

  const barrel = along(
    new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length - flangeThickness * 2, 64), paint),
  );
  body.add(barrel);

  for (const x of [headX, -headX]) {
    const flange = new THREE.Mesh(
      new RoundedBoxGeometry(flangeThickness, flangeSize, flangeSize, 4, 0.08),
      paintDark,
    );
    flange.position.x = x;
    body.add(flange);

    // Oil port on top of each flange, capped in brand orange.
    const port = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 32), steel);
    port.position.set(x, flangeSize / 2 + 0.1, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 32), accent);
    cap.position.set(x, flangeSize / 2 + 0.24, 0);
    body.add(port, cap);
  }

  // Four tie rods through the flange corners, with hex nuts on both ends.
  const tieOffset = 0.56;
  for (const y of [-tieOffset, tieOffset]) {
    for (const z of [-tieOffset, tieOffset]) {
      const rod = along(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, length + 0.32, 24), chrome));
      rod.position.set(0, y, z);
      body.add(rod);
      for (const x of [length / 2 + 0.08, -(length / 2 + 0.08)]) {
        const nut = along(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.13, 6), steel));
        nut.position.set(x, y, z);
        body.add(nut);
      }
    }
  }

  // Nameplate on top of the barrel.
  const plate = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.03, 0.34, 2, 0.012), accent);
  plate.position.set(0, radius + 0.01, 0);
  body.add(plate);

  // Rod gland (wiper seal) at the head end.
  const glandX = length / 2 + 0.07;
  const gland = along(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 48), rubber));
  gland.position.x = glandX;
  body.add(gland);

  // Clevis mount at the cap end.
  const clevisBlock = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.5, 0.42, 3, 0.05), steel);
  clevisBlock.position.x = -(length / 2 + 0.17);
  const clevisEye = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.08, 20, 48), steel);
  clevisEye.position.x = -(length / 2 + 0.52);
  body.add(clevisBlock, clevisEye);

  // Piston rod: spans x ∈ [-rodLength, 0] inside its group, eye end beyond 0.
  const rodLength = 3;
  const rodGroup = new THREE.Group();
  const rod = along(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, rodLength, 48), chrome));
  rod.position.x = -rodLength / 2;
  const neck = along(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 32), steel));
  neck.position.x = 0.11;
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.085, 20, 48), steel);
  eye.position.x = 0.5;
  rodGroup.add(rod, neck, eye);
  body.add(rodGroup);

  const minExtension = 0.35;
  const strokeLength = 1.5;
  const setStroke = (fraction: number) => {
    rodGroup.position.x = glandX + 0.07 + minExtension + fraction * strokeLength;
  };
  setStroke(0.5);

  // Centre the assembly at mid-stroke, then tilt to a three-quarter view.
  body.position.x = -0.85;
  const root = new THREE.Group();
  root.add(body);
  root.rotation.set(0.12, -0.55, 0.1);
  root.scale.setScalar(0.92);

  return {
    object: root,
    update(elapsed) {
      // Smooth extend-and-retract, slowing at each end like a real stroke.
      const phase = (elapsed % STROKE_SECONDS) / STROKE_SECONDS;
      setStroke((1 - Math.cos(phase * Math.PI * 2)) / 2);
      root.position.y = Math.sin(elapsed * 0.9) * 0.06;
    },
  };
}
