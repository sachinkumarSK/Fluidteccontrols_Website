"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

const SLIDE_INTERVAL_MS = 10_000;

type ImageSlideshowProps = {
  images: string[];
  alt: string;
  priority?: boolean;
  sizes?: string;
};

/**
 * Crossfades through `images` in place, one at a time, every 10s. Used
 * whenever a slot has more than one photo (see resolveImageGallery) —
 * with a single image it just renders that image, no timer involved.
 */
export function ImageSlideshow({ images, alt, priority, sizes }: ImageSlideshowProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % images.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [images.length]);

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
    </>
  );
}
