import Link from "next/link";
import { ArrowUpRight, Gauge } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { Badge } from "@/components/ui/badge";
import type { ProductVariant } from "@/lib/products-data";

export function VariantCard({
  categorySlug,
  variant,
}: {
  categorySlug: string;
  variant: ProductVariant;
}) {
  return (
    <Link
      href={`/products/${categorySlug}/${variant.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-foreground/5 sm:flex-row"
    >
      <SmartImage
        src={`images/products/${categorySlug}/${variant.slug}`}
        alt={variant.name}
        ratio="square"
        icon={Gauge}
        label={variant.name}
        className="w-full rounded-none border-0 sm:w-56 sm:shrink-0 sm:border-r"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">{variant.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {variant.tagline}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {variant.specs.slice(0, 3).map((spec) => (
            <Badge
              key={spec.label}
              variant="secondary"
              // Long specs wrap onto a second line instead of pushing the photo narrower.
              className="h-auto min-h-5 py-0 leading-4.5 font-normal whitespace-normal"
            >
              {spec.label}: {spec.value}
            </Badge>
          ))}
        </div>
        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-primary">
          View full specifications
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
