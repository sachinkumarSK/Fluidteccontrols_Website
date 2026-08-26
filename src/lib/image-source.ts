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
