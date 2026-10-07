import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/*
 * Shared materials, shapes and textures for the product models. Every
 * model builds its own materials (the stage disposes them on unmount), so
 * these are factories, not shared instances.
 */

/** Paint colours sampled from the product photos. */
export const PAINT = {
  blue: 0x1463d6,
  green: 0x3fa85c,
  mint: 0x7ccf9a,
  orange: 0xf27a2a,
  red: 0xd62828,
  yellow: 0xf5c518,
} as const;

export const materials = {
  /** Glossy industrial enamel. */
  paint: (color: number) =>
    new THREE.MeshPhysicalMaterial({ color, metalness: 0.3, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.14 }),
  chrome: () => new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.06 }),
  /** Machined steel; rougher reads as cast or ground. */
  steel: (roughness = 0.3, color = 0x9aa2ad) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }),
  darkSteel: () => new THREE.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.9, roughness: 0.45 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.7 }),
  plastic: (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.05 }),
  /** Self-lit indicator light. */
  led: (color: number) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 }),
  textured: (map: THREE.Texture, roughness = 0.4) => new THREE.MeshStandardMaterial({ map, roughness, metalness: 0.2 }),
};

/** Moves a mesh and returns it, so parts can be placed inline. */
export function at<T extends THREE.Object3D>(object: T, x: number, y: number, z: number): T {
  object.position.set(x, y, z);
  return object;
}

/** A box with softened edges, like a machined or fabricated part. */
export function box(width: number, height: number, depth: number, material: THREE.Material, radius = 0.03) {
  const r = Math.min(radius, width / 2, height / 2, depth / 2);
  return new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 3, r), material);
}

/** A cylinder standing on its axis (Y). */
export function cylinder(radiusTop: number, radiusBottom: number, height: number, material: THREE.Material, segments = 40) {
  return new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
}

/** Lays a Y-axis mesh along X. */
export function alongX<T extends THREE.Object3D>(object: T): T {
  object.rotation.z = Math.PI / 2;
  return object;
}

/** Lays a Y-axis mesh along Z. */
export function alongZ<T extends THREE.Object3D>(object: T): T {
  object.rotation.x = Math.PI / 2;
  return object;
}

/** A hose or pipe following a smooth curve through the given points. */
export function pipe(points: [number, number, number][], radius: number, material: THREE.Material) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "centripetal");
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 96, radius, 14, false), material);
}

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Yellow and black diagonal safety stripes, as on press rams. */
export function stripeTexture(repeat = 6) {
  return canvasTexture(512, 64, (ctx) => {
    ctx.fillStyle = "#f5c518";
    ctx.fillRect(0, 0, 512, 64);
    ctx.fillStyle = "#111111";
    const step = 512 / repeat;
    for (let x = -64; x < 512 + 64; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x + step / 2, 64);
      ctx.lineTo(x + step / 2 + 64, 0);
      ctx.lineTo(x + 64, 0);
      ctx.closePath();
      ctx.fill();
    }
  });
}

/** A pressure gauge face: white dial, tick marks and a red zone. */
export function gaugeTexture() {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#f4f4f2";
    ctx.beginPath();
    ctx.arc(128, 128, 126, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(128, 128);
    for (let i = 0; i <= 40; i++) {
      const angle = Math.PI * 0.75 + (i / 40) * Math.PI * 1.5;
      const major = i % 5 === 0;
      ctx.strokeStyle = i > 32 ? "#d62828" : "#1b1b1b";
      ctx.lineWidth = major ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * (major ? 86 : 96), Math.sin(angle) * (major ? 86 : 96));
      ctx.lineTo(Math.cos(angle) * 110, Math.sin(angle) * 110);
      ctx.stroke();
    }
    ctx.fillStyle = "#1b1b1b";
    ctx.font = "bold 26px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("bar", 0, 58);
  });
}

/**
 * A round pressure gauge facing +Z: chrome bezel, dial face and a needle
 * that `setReading(0..1)` swings across the scale.
 */
export function gauge(radius: number) {
  const group = new THREE.Group();
  const bezel = alongZ(cylinder(radius * 1.12, radius * 1.12, radius * 0.4, materials.chrome(), 48));
  const face = alongZ(cylinder(radius, radius, radius * 0.42, materials.textured(gaugeTexture(), 0.3), 48));
  // Cylinder caps map the texture upside down when laid along Z; turn it upright.
  face.rotation.y = Math.PI;
  const needlePivot = new THREE.Group();
  needlePivot.position.z = radius * 0.23;
  const needle = at(box(radius * 0.06, radius * 0.8, radius * 0.03, materials.plastic(0xd62828), 0.005), 0, radius * 0.38, 0);
  needlePivot.add(needle);
  group.add(bezel, face, needlePivot);
  return {
    object: group,
    setReading(fraction: number) {
      // 0 = lower left, 1 = lower right, across 270 degrees of scale.
      needlePivot.rotation.z = Math.PI * 0.75 - fraction * Math.PI * 1.5;
    },
  };
}

/** A hex bolt head or nut, axis along Y. */
export function hex(radius: number, height: number, material: THREE.Material) {
  return cylinder(radius, radius, height, material, 6);
}
