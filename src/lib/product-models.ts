import type { ProductModel } from "@/components/three/three-canvas";

/**
 * The 3D model shown for each product line, and the catalog variant it was
 * modelled on (its photo was the reference). A category without an entry
 * here, such as a new one added in the product editor, shows its photo.
 */
export const CATEGORY_MODELS: Record<string, { model: ProductModel; variantSlug: string }> = {
  "hydraulic-cylinders": { model: "cylinder-green", variantSlug: "tie-rod-cylinders" },
  "hydraulic-power-packs": { model: "power-pack", variantSlug: "standard-power-packs" },
  "hydraulic-presses": { model: "press", variantSlug: "h-frame-presses" },
  "special-purpose-machines": { model: "spm", variantSlug: "fly-cutter-spm-1" },
  "quick-die-change-systems": { model: "die-clamp", variantSlug: "hydraulic-die-clamp" },
  "manifold-blocks": { model: "manifold", variantSlug: "hydraulic-mainifold-block" },
};
