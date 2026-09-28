"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// How long each photo stays before the slideshow moves on, in milliseconds.
// 3_000 = 3 seconds. Change this one number to change the speed everywhere.
const SLIDE_INTERVAL_MS = 3_000;

type ImageSlideshowProps = {
  images: string[];
  alt: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * Crossfades through `images` in place, one at a time, every 3s. Used
 * whenever a slot has more than one photo (see resolveImageGallery) —
 * with a single image it just renders that image, no timer involved.
 * A ">" button jumps to the next photo, wrapping back to the first, and
 * the 3s timer starts over after each click.
 */
export function ImageSlideshow({ images, alt, priority, sizes }: ImageSlideshowProps) {
  const [index, setIndex] = useState(0);

  // Re-armed every time the photo changes, so a click on ">" is followed
  // by a full 3s before the next automatic switch.
  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setTimeout(() => {
      setIndex((current) => (current + 1) % images.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [index, images.length]);

  function showNext(event: React.MouseEvent<HTMLButtonElement>) {
    // Product cards wrap the photo in a link; switching photos must not open the product.
    event.preventDefault();
    event.stopPropagation();
    setIndex((current) => (current + 1) % images.length);
  }

  return (
    <>
      {images.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          priority={priority && i === 0}
          sizes={sizes}
          className={cn(
            "object-cover transition-opacity duration-1000 ease-in-out",
            i === index ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      {images.length > 1 && (
        <button
          type="button"
          onClick={showNext}
          aria-label={`Next image (${index + 1} of ${images.length})`}
          className="absolute top-1/2 right-3 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white shadow-md backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <ChevronRight className="size-5" strokeWidth={2.25} />
        </button>
      )}
    </>
  );
}
