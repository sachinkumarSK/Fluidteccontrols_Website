import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"];

/**
 * Looks for a real, user-supplied image under public/<basePath>.<ext>
 * (any of the extensions above, checked in that order) and returns its
 * public URL if one exists on disk.
 *
 * This lets pages render a real photo the moment one is dropped into
 * `public/images/...` with the expected name, and fall back to a labeled
 * placeholder until then — see public/images/README.txt for the full list
 * of expected filenames.
 *
 * `basePath` has no leading slash and no extension, e.g. "images/hero".
 */
export function resolveImage(basePath: string): string | null {
  for (const ext of EXTENSIONS) {
    const relative = `${basePath}.${ext}`;
    const absolute = path.join(process.cwd(), "public", relative);
    if (fs.existsSync(absolute)) {
      return `/${relative}`;
    }
  }
  return null;
}

const MAX_GALLERY_IMAGES = 12;

/**
 * Looks for a whole set of images for the same slot: public/<basePath>.<ext>
 * (the first/primary photo), then public/<basePath>-2.<ext>,
 * public/<basePath>-3.<ext>, and so on in the SAME folder — no subfolders
 * needed. Stops at the first missing number, so numbering must be
 * consecutive starting at 2. Returns just the primary image (as a
 * single-item array) when no "-2" file exists, and [] when nothing exists.
 */
export function resolveImageGallery(basePath: string): string[] {
  const first = resolveImage(basePath);
  if (!first) return [];

  const images = [first];
  for (let i = 2; i <= MAX_GALLERY_IMAGES; i++) {
    const next = resolveImage(`${basePath}-${i}`);
    if (!next) break;
    images.push(next);
  }
  return images;
}
