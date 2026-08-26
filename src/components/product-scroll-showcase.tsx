"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/image-placeholder";
import { SpecTable } from "@/components/spec-table";
import { cn } from "@/lib/utils";
import type { Spec } from "@/lib/products-data";

const DESKTOP_MIN_WIDTH = 1024; // matches Tailwind's `lg` breakpoint
const START_WIDTH = 100;
const END_WIDTH = 44;

type ProductScrollShowcaseProps = {
  imageSrc: string | null;
  imageAlt: string;
  eyebrow: string;
  title: string;
  description: string;
  specs: Spec[];
  href: string;
  ctaLabel: string;
  /** Which side the image docks to once shrunk (desktop only). */
  direction?: "left" | "right";
  /** Pass true only for a showcase that's above the fold on load. */
  priority?: boolean;
  className?: string;
};

/**
 * Full-bleed product photo that opens completely full-screen and, as the
 * visitor scrolls, shrinks down to dock on one side while the product
 * specification reveals on the other. Desktop-only effect (lg and up) —
 * the same content just stacks normally on smaller screens, no scroll
 * animation there.
 *
 * Driven by a single scroll-position → width% calculation (rAF-throttled),
 * not a heavier scroll-jacking library. Flexbox does the actual "reveal" of
 * the spec panel for free: as the image's explicit width shrinks, the
 * `flex-1` panel next to it is naturally given the freed-up space. Which
 * side is which is just `flex-row` vs `flex-row-reverse` — the width/opacity
 * math is identical either way.
 */
export function ProductScrollShowcase({
  imageSrc,
  imageAlt,
  eyebrow,
  title,
  description,
  specs,
  href,
  ctaLabel,
  direction = "left",
  priority = false,
  className,
}: ProductScrollShowcaseProps) {
  const sectionRef = React.useRef<HTMLElement>(null);
  const [widthPct, setWidthPct] = React.useState<number | null>(null);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    const update = () => {
      if (window.innerWidth < DESKTOP_MIN_WIDTH || reduceMotion) {
        setWidthPct(END_WIDTH);
        setProgress(1);
        return;
      }
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = rect.height - vh;
      const raw = scrollable > 0 ? -rect.top / scrollable : 1;
      const clamped = Math.min(1, Math.max(0, raw));
      setWidthPct(START_WIDTH - clamped * (START_WIDTH - END_WIDTH));
      setProgress(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Spec panel content fades in over the back half of the shrink, so it
  // isn't fighting the full-screen photo for attention early on.
  const specOpacity = Math.min(1, Math.max(0, (progress - 0.2) / 0.8));

  return (
    <section ref={sectionRef} className={cn("relative lg:h-[220vh]", className)}>
      <div
        className={cn(
          "flex flex-col lg:sticky lg:top-0 lg:h-screen lg:overflow-hidden",
          direction === "right" ? "lg:flex-row-reverse" : "lg:flex-row",
        )}
      >
        {/* Image panel — full width to start, docks left/right on desktop scroll */}
        <div
          className="relative aspect-[4/3] w-full shrink-0 overflow-hidden lg:aspect-auto lg:h-full"
          style={widthPct !== null ? { width: `${widthPct}%` } : undefined}
        >
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              sizes="100vw"
              priority={priority}
              className="object-cover"
            />
          ) : (
            <ImagePlaceholder
              ratio="video"
              label="Featured product photograph"
              className="absolute inset-0 aspect-auto h-full w-full rounded-none border-0"
            />
          )}
        </div>

        {/* Spec panel — revealed as the image panel shrinks */}
        <div className="flex min-w-0 flex-1 items-center bg-background px-6 py-12 sm:px-10 lg:px-16 lg:py-0">
          <div
            className="w-full max-w-md"
            style={widthPct !== null ? { opacity: specOpacity } : undefined}
          >
            <Badge variant="outline">{eyebrow}</Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl">
              {title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            <div className="mt-6">
              <SpecTable specs={specs} />
            </div>
            <Button
              render={<Link href={href} />}
              nativeButton={false}
              className="mt-6 gap-2"
            >
              {ctaLabel}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
