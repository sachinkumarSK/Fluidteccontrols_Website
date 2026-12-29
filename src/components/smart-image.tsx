import Image from "next/image";
import { cn } from "@/lib/utils";
import { resolveImageGallery } from "@/lib/image-source";
import { ImagePlaceholder, ratioClass, type ImageRatio } from "@/components/image-placeholder";
import { ImageSlideshow } from "@/components/image-slideshow";

type SmartImageProps = {
  /** Path under public/, no leading slash and no extension, e.g. "images/hero". */
  src: string;
  alt: string;
  label?: string;
  ratio?: ImageRatio;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  className?: string;
  tone?: "light" | "dark";
  priority?: boolean;
  sizes?: string;
  /** Slim photo on phones: change photo by swiping, without arrows over it. */
  compact?: boolean;
};

/**
 * Renders a real image if one has been dropped into public/<src>.(jpg|png|webp|...),
 * otherwise falls back to the labeled ImagePlaceholder. See public/images/README.txt.
 */
export function SmartImage({
  src,
  alt,
  label,
  ratio = "video",
  icon,
  className,
  tone = "light",
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  compact,
}: SmartImageProps) {
  const images = resolveImageGallery(src);

  if (images.length === 0) {
    return (
      <ImagePlaceholder ratio={ratio} icon={icon} label={label} className={className} tone={tone} />
    );
  }

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-2xl border bg-muted",
        ratioClass[ratio],
        className,
      )}
    >
      {images.length > 1 ? (
        <ImageSlideshow images={images} alt={alt} priority={priority} sizes={sizes} compact={compact} />
      ) : (
        <Image
          src={images[0]}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}
    </div>
  );
}
