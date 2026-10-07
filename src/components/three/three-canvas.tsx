"use client";

import { useEffect, useRef, useState } from "react";

import { buildCylinder } from "./models/cylinder";
import { buildDieClamp } from "./models/die-clamp";
import { buildManifold } from "./models/manifold";
import { buildPowerPack } from "./models/power-pack";
import { buildPress } from "./models/press";
import { buildSpm } from "./models/spm";
import { PAINT } from "./parts";
import { mountStage, type BuiltModel, type StageOptions } from "./stage";

const builders = {
  cylinder: () => buildCylinder(),
  "cylinder-green": () => buildCylinder(PAINT.mint),
  "power-pack": buildPowerPack,
  press: buildPress,
  spm: buildSpm,
  "die-clamp": buildDieClamp,
  manifold: buildManifold,
} satisfies Record<string, () => BuiltModel>;

export type ProductModel = keyof typeof builders;

// Long, slim cylinders come in closer to fill the frame.
const stageOptions: Partial<Record<ProductModel, StageOptions>> = {
  cylinder: { cameraPosition: [0, 1, 6.4] },
  "cylinder-green": { cameraPosition: [0, 1, 6.4] },
};

/** The WebGL canvas itself. Loaded only in the browser; see ProductModelViewer. */
export default function ThreeCanvas({ model, fallback }: { model: ProductModel; fallback?: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    try {
      return mountStage(container, builders[model], stageOptions[model]);
    } catch (error) {
      // No WebGL (old device, or disabled): show the photo instead.
      console.warn("3D scene unavailable, showing fallback:", error);
      const id = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(id);
    }
  }, [model]);

  if (failed) return <>{fallback}</>;
  return <div ref={containerRef} className="absolute inset-0" />;
}
