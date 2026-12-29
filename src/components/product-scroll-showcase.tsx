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

/** The showcase photos are 1586 x 992. The docked photo keeps this shape, so the whole machine shows. */
const PHOTO_RATIO = 1586 / 992;
/** Share of the screen width the docked photo may use (the text column gets the rest). */
const PHOTO_SHARE = 0.56;
/** Space between the docked photo and the screen edge, and its corner radius, in px. */
const PHOTO_MARGIN = 40;
const PHOTO_RADIUS = 24;
/** The photo is docked by this point of the pinned scroll; the rest is time to read. */
const DOCKED_AT = 0.72;
/** How long the animation takes to catch up with the scroll wheel, in ms. Higher is softer. */
const SMOOTHING_MS = 110;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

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
 * Desktop (lg and up): the photo opens edge to edge under the header with the
 * product name on it. While the section is pinned, scrolling pulls the photo
 * back into a rounded card on one side, and the specification rises in line
 * by line on the other.
 *
 * The text column has its final width from the start, so the text never
 * re-wraps while the photo moves. The motion eases towards the scroll
 * position instead of jumping with each notch of the mouse wheel, and
 * scrolling back up plays it in reverse.
 *
 * Below lg nothing is pinned: the photo sits above the text and settles from
 * a slight zoom as it scrolls into view. With reduced motion turned on,
 * everything shows in its final place.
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
  const stageRef = React.useRef<HTMLDivElement>(null);
  const photoRef = React.useRef<HTMLDivElement>(null);
  const zoomRef = React.useRef<HTMLDivElement>(null);
  const captionRef = React.useRef<HTMLDivElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const photo = photoRef.current;
    const zoom = zoomRef.current;
    const caption = captionRef.current;
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!section || !stage || !photo || !zoom || !caption || !panel || !content) return;

    const desktop = window.matchMedia("(min-width: 64rem)"); // Tailwind's `lg`
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Everything that rises in, in reading order: label, name, text, table, its rows, button.
    const lines = [...content.querySelectorAll<HTMLElement>("[data-line], tr")];

    /** Where the scroll position says the animation should be, 0 to 1. */
    const targetProgress = () => {
      if (reducedMotion.matches) return 1;
      const rect = section.getBoundingClientRect();
      if (!desktop.matches) {
        // From the photo's top edge entering the screen until it is fully in view.
        return clamp((window.innerHeight - rect.top) / (photo.offsetHeight * 1.4));
      }
      const pinnedAt = parseFloat(getComputedStyle(stage).top) || 0;
      const distance = rect.height - stage.offsetHeight;
      return distance > 0 ? clamp((pinnedAt - rect.top) / distance) : 1;
    };

    const renderDesktop = (p: number) => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const docked = easeInOut(clamp(p / DOCKED_AT));
      const endWidth = Math.min(width * PHOTO_SHARE - PHOTO_MARGIN, (height - PHOTO_MARGIN * 2) * PHOTO_RATIO);
      const endHeight = endWidth / PHOTO_RATIO;
      const endLeft = direction === "left" ? PHOTO_MARGIN : width - PHOTO_MARGIN - endWidth;

      photo.style.left = `${mix(0, endLeft, docked)}px`;
      photo.style.top = `${mix(0, (height - endHeight) / 2, docked)}px`;
      photo.style.width = `${mix(width, endWidth, docked)}px`;
      photo.style.height = `${mix(height, endHeight, docked)}px`;
      photo.style.borderRadius = `${PHOTO_RADIUS * docked}px`;
      zoom.style.transform = "";

      const captionOut = clamp(p / 0.22);
      caption.style.opacity = String(1 - captionOut);
      caption.style.transform = `translateY(${-24 * captionOut}px)`;

      lines.forEach((line, i) => {
        // Starts once the photo has cleared the text column, so no line shows half covered.
        const t = easeOut(clamp((p - 0.5 - i * 0.022) / 0.22));
        line.style.opacity = String(t);
        line.style.transform = t < 1 ? `translateY(${28 * (1 - t)}px)` : "";
      });
    };

    const renderMobile = (p: number) => {
      zoom.style.transform = p < 1 ? `scale(${mix(1.18, 1, easeOut(p))})` : "";
    };

    /** Clears the other layout's inline styles, and shrinks the text a little on short screens so it always fits. */
    const layOut = () => {
      photo.removeAttribute("style");
      content.style.transform = "";
      lines.forEach((line) => {
        line.style.opacity = "";
        line.style.transform = "";
      });
      if (desktop.matches) {
        const fit = (panel.clientHeight - 40) / content.offsetHeight;
        if (fit < 1) content.style.transform = `scale(${Math.max(0.7, fit)})`;
      }
    };

    let current = targetProgress();
    let frame = 0;
    let lastTime = 0;

    const render = () => (desktop.matches ? renderDesktop(current) : renderMobile(current));

    const step = (time: number) => {
      const target = targetProgress();
      const elapsed = lastTime ? Math.min(64, time - lastTime) : 16;
      lastTime = time;
      current += (target - current) * (1 - Math.exp(-elapsed / SMOOTHING_MS));
      const settled = Math.abs(target - current) < 0.0005;
      if (settled) current = target;
      render();
      frame = settled ? 0 : requestAnimationFrame(step);
      if (settled) lastTime = 0;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onResize = () => {
      layOut();
      current = targetProgress();
      render();
    };

    onResize();
    document.fonts?.ready.then(onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [direction]);

  return (
    // The extra height on desktop is the scroll distance the animation plays over.
    <section ref={sectionRef} className={cn("relative lg:h-[180vh] lg:motion-reduce:h-auto", className)}>
      <div
        ref={stageRef}
        className="relative overflow-hidden bg-background lg:sticky lg:top-[calc(4rem+1px)] lg:h-[calc(100vh-4rem-1px)]"
      >
        <div
          ref={photoRef}
          className="relative z-10 aspect-[1586/992] w-full overflow-hidden bg-brand-navy lg:absolute lg:inset-0 lg:aspect-auto lg:h-full lg:shadow-2xl lg:shadow-foreground/20"
        >
          <div ref={zoomRef} className="absolute inset-0">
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
          {/* Opening caption, desktop only. The same words follow in the text column, so it's hidden from screen readers. */}
          <div
            ref={captionRef}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-linear-to-t from-black/75 to-transparent pt-32 pb-12 lg:block motion-reduce:lg:hidden"
          >
            <div className="mx-auto max-w-7xl px-8">
              <p className="text-sm font-semibold tracking-[0.14em] text-brand-accent uppercase">{eyebrow}</p>
              <p className="mt-2 text-5xl font-semibold tracking-tight text-white xl:text-6xl">{title}</p>
            </div>
          </div>
        </div>

        {/* Text column: already at its final width behind the photo. */}
        <div
          ref={panelRef}
          className={cn(
            "flex items-center justify-center px-4 py-10 sm:px-6 lg:absolute lg:inset-y-0 lg:w-[44%] lg:px-10 lg:py-0 xl:px-14",
            direction === "left" ? "lg:right-0" : "lg:left-0",
          )}
        >
          <div ref={contentRef} className="w-full max-w-xl">
            <div data-line>
              <Badge variant="outline">{eyebrow}</Badge>
            </div>
            <h2
              data-line
              className="mt-3 text-3xl font-semibold tracking-tight text-foreground text-balance sm:text-4xl"
            >
              {title}
            </h2>
            <p data-line className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
            <div data-line className="mt-5 lg:[&_td]:py-2.5">
              <SpecTable specs={specs} />
            </div>
            <div data-line className="mt-5">
              <Button render={<Link href={href} />} nativeButton={false} className="gap-2">
                {ctaLabel}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
