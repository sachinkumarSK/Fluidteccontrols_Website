import Link from "next/link";
import { ArrowUpRight, Gauge } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { Badge } from "@/components/ui/badge";
import type { ProductVariant } from "@/lib/products-data";
import { cn } from "@/lib/utils";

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
      className="group flex overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-foreground/5"
    >
      <SmartImage
        src={`images/products/${categorySlug}/${variant.slug}`}
        alt={variant.name}
        ratio="square"
        icon={Gauge}
        label={variant.name}
        sizes="320px"
        compact
        // Phones: a slim photo beside the text, as tall as the card.
        className="aspect-auto w-28 shrink-0 rounded-none border-0 border-r sm:aspect-square sm:w-56"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">{variant.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {variant.tagline}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {variant.specs.slice(0, 3).map((spec, i) => (
            <Badge
              key={spec.label}
              variant="secondary"
              // Long specs wrap onto a second line instead of pushing the photo narrower.
              className={cn(
                "h-auto min-h-5 py-0 leading-4.5 font-normal whitespace-normal max-sm:rounded-md max-sm:px-1.5 max-sm:text-[0.8rem]",
                i === 2 && "max-sm:hidden",
              )}
            >
              {spec.label}: {spec.value}
            </Badge>
          ))}
        </div>
        <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-medium text-primary-text">
          View full specifications
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
