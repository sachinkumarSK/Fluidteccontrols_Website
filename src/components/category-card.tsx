import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import type { ProductCategory } from "@/lib/products-data";

export function CategoryCard({
  category,
  icon: Icon,
  index,
}: {
  category: ProductCategory;
  icon: React.ComponentType<{ className?: string }>;
  index?: number;
}) {
  return (
    <Link
      href={`/products/${category.slug}`}
      className="group flex h-full overflow-hidden sm:flex-col rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-foreground/5"
    >
      {/* Phones: photo beside the text; from sm up: photo on top. */}
      <div className="relative w-32 shrink-0 sm:w-auto">
        <SmartImage
          src={`images/categories/${category.slug}`}
          alt={category.name}
          ratio="wide"
          icon={Icon}
          label={category.shortName}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 320px"
          className="aspect-auto h-full rounded-none border-0 border-r sm:aspect-[21/9] sm:h-auto sm:border-r-0 sm:border-b"
        />
        {typeof index === "number" && (
          <span className="absolute top-3 left-3 flex size-7 items-center justify-center rounded-full bg-brand-navy/80 text-xs font-semibold text-white backdrop-blur">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-foreground">{category.name}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {category.tagline}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary-text">
          Explore range
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
