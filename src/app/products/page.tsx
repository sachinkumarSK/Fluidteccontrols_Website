import type { Metadata } from "next";
import { Cuboid, Gauge, MoveVertical, RefreshCw, Settings2, SquareStack } from "lucide-react";

import { SectionHeading } from "@/components/section-heading";
import { CategoryCard } from "@/components/category-card";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { productCategories } from "@/lib/products-data";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Hydraulic cylinders, power packs, presses, special purpose machines and quick die change systems from Fluidteccontrols.",
  alternates: { canonical: "/products" },
};

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "hydraulic-cylinders": MoveVertical,
  "hydraulic-power-packs": Gauge,
  "hydraulic-presses": SquareStack,
  "special-purpose-machines": Settings2,
  "quick-die-change-systems": RefreshCw,
  "manifold-blocks": Cuboid,
};

export default function ProductsPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b bg-muted/40">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint-grid-light" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Product catalog"
            title="Everything we design, build and test in-house"
            description="Six product lines covering the hydraulic circuit end to end — from the cylinder, the power pack that drives it and the manifold block that controls it, to the press frame, the special purpose station, and the die-change system around it."
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {productCategories.map((category, i) => (
            <Reveal key={category.slug} delay={i * 60}>
              <CategoryCard
                category={category}
                icon={categoryIcons[category.slug] ?? Settings2}
                index={i}
              />
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBand
        title="Not sure which product line fits your process?"
        description="Describe the job — the load, the cycle, the environment — and our engineers will point you to the right configuration."
      />
    </>
  );
}
