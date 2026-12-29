"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** How far a finger has to move sideways to count as a swipe, in px. */
const SWIPE_DISTANCE = 30;

type ImageSlideshowProps = {
  images: string[];
  alt: string;
  priority?: boolean;
  sizes?: string;
  /** For slim photos on phones: dots and swiping only, no arrows covering the picture. */
  compact?: boolean;
};

/**
 * A set of photos in one slot. Nothing moves on its own: the visitor changes
 * photo with the arrows or by swiping, and the dots show which one they're
 * on. Goes round in a loop. With a single image it just renders that image.
 */
export function ImageSlideshow({ images, alt, priority, sizes, compact }: ImageSlideshowProps) {
  const [index, setIndex] = useState(0);
  // The other photos only download once the visitor reaches for them.
  const [ready, setReady] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const go = (step: number) => {
    setReady(true);
    setIndex((current) => (current + step + images.length) % images.length);
  };

  const onArrow = (event: React.MouseEvent, step: number) => {
    // Product cards wrap the photo in a link; switching photos must not open the product.
    event.preventDefault();
    event.stopPropagation();
    go(step);
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    swiped.current = true;
    go(dx < 0 ? 1 : -1);
  };

  const arrow = cn(
    "absolute top-1/2 z-10 size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white shadow-md backdrop-blur-sm transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
    compact ? "hidden sm:flex" : "flex max-lg:size-11",
  );

  return (
    <div
      className="absolute inset-0 touch-pan-y"
      onPointerEnter={() => setReady(true)}
      onFocus={() => setReady(true)}
      onTouchStart={(event) => {
        swiped.current = false;
        touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        setReady(true);
      }}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => (touchStart.current = null)}
      onClickCapture={(event) => {
        // A swipe that ends on a product card must not open the product.
        if (!swiped.current) return;
        swiped.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {images.map((src, i) =>
        i === 0 || ready ? (
          <Image
            key={src}
            src={src}
            alt={i === index ? alt : ""}
            fill
            priority={priority && i === 0}
            sizes={sizes}
            className={cn(
              "object-cover transition-opacity duration-400 ease-out motion-reduce:transition-none",
              i === index ? "opacity-100" : "opacity-0",
            )}
          />
        ) : null,
      )}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(event) => onArrow(event, -1)}
            aria-label={`Previous image (${index + 1} of ${images.length})`}
            className={cn(arrow, "left-3")}
          >
            <ChevronLeft className="size-5" strokeWidth={2.25} />
          </button>
          <button
            type="button"
            onClick={(event) => onArrow(event, 1)}
            aria-label={`Next image (${index + 1} of ${images.length})`}
            className={cn(arrow, "right-3")}
          >
            <ChevronRight className="size-5" strokeWidth={2.25} />
          </button>
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2 py-1.5 backdrop-blur-sm"
          >
            {images.map((src, i) => (
              <span
                key={src}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === index ? "w-4 bg-white" : "w-1.5 bg-white/55",
                )}
              />
            ))}
          </span>
        </>
      )}
    </div>
  );
}
