// Pure gallery logic for the product editor: no network, no Worker APIs, so it
// can be unit-tested with plain Node (see test/gallery.test.ts).
//
// The website's Gallery page (src/lib/gallery-data.ts in the site) reads the
// R2 bucket like this, and everything here follows the same rules:
//   gallery/gallery.json            the list: [{ slug, title, description }], in page order
//   gallery/<slug>.(mp4|webm|mov)   the video (first extension found wins)
//   gallery/<slug>.(jpg|...|avif)   optional thumbnail (first extension found wins)

export const GALLERY_PREFIX = "gallery/";
export const MANIFEST_KEY = `${GALLERY_PREFIX}gallery.json`;
/** Copies of the list before each change, kept outside gallery/ so the site never sees them. */
export const HISTORY_PREFIX = "gallery-history/";

/** Same order of preference as the website. */
export const VIDEO_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};
export const THUMBNAIL_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};
export const VIDEO_EXTENSIONS = Object.keys(VIDEO_TYPES);
export const THUMBNAIL_EXTENSIONS = Object.keys(THUMBNAIL_TYPES);

/** Upload part size. R2 needs every part except the last to be the same size (at least 5 MiB). */
export const PART_SIZE = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 5 * 1024 * 1024 * 1024;
export const MAX_THUMBNAIL_BYTES = 15 * 1024 * 1024;

export const LIMITS = { title: 120, description: 1000 };

export type GalleryEntry = { slug: string; title: string; description: string };
export type BucketObject = { key: string; size: number; uploaded: string; etag: string };
export type FileKind = "video" | "thumbnail";

export class GalleryInputError extends Error {
  fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super(Object.values(fields)[0] ?? "Please check the form.");
    this.fields = fields;
  }
}

// ---------------------------------------------------------------------------
// Names and keys

/** Existing videos use names like "robot_gripper" and "100_ton_High_speed_Press", so allow those too. */
const SLUG_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/;

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && SLUG_PATTERN.test(slug);
}

export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

/**
 * Reads an upload target like "gallery/press-demo.mp4". Returns null for
 * anything else, including gallery.json, other folders and unknown types,
 * so uploads can never overwrite the list or escape the gallery folder.
 */
export function parseFileKey(key: unknown): { slug: string; ext: string; kind: FileKind } | null {
  if (typeof key !== "string" || !key.startsWith(GALLERY_PREFIX)) return null;
  const name = key.slice(GALLERY_PREFIX.length);
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return null;
  const slug = name.slice(0, dot);
  const ext = name.slice(dot + 1);
  if (!isValidSlug(slug)) return null;
  if (VIDEO_TYPES[ext]) return { slug, ext, kind: "video" };
  if (THUMBNAIL_TYPES[ext]) return { slug, ext, kind: "thumbnail" };
  return null;
}

export function contentTypeFor(ext: string): string {
  return VIDEO_TYPES[ext] ?? THUMBNAIL_TYPES[ext] ?? "application/octet-stream";
}

/** Videos are fetched with ?v=<etag>, so they can be cached for good; thumbnails can't. */
export function cacheControlFor(kind: FileKind): string {
  return kind === "video" ? "public, max-age=31536000, immutable" : "public, max-age=300";
}

// ---------------------------------------------------------------------------
// The list (gallery.json)

export function parseManifest(text: string | null): GalleryEntry[] {
  if (!text) return [];
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed)) throw new Error("gallery.json must contain a JSON list.");
  return parsed.filter(
    (entry): entry is GalleryEntry =>
      typeof entry?.slug === "string" && typeof entry?.title === "string" && typeof entry?.description === "string",
  );
}

export function serializeManifest(entries: GalleryEntry[]): string {
  return JSON.stringify(entries, null, 2) + "\n";
}

export function cleanEntryText(raw: unknown): { title: string; description: string } {
  const input = (raw ?? {}) as Record<string, unknown>;
  const title = typeof input.title === "string" ? input.title.replace(/\s+/g, " ").trim() : "";
  const description = typeof input.description === "string" ? input.description.replace(/\r\n/g, "\n").trim() : "";
  const errors: Record<string, string> = {};
  if (!title) errors.title = "Please enter a title for the video.";
  else if (title.length > LIMITS.title) errors.title = `The title is too long (${LIMITS.title} characters at most).`;
  if (description.length > LIMITS.description) {
    errors.description = `The description is too long (${LIMITS.description} characters at most).`;
  }
  if (Object.keys(errors).length) throw new GalleryInputError(errors);
  return { title, description };
}

// ---------------------------------------------------------------------------
// Files in the bucket

function find(objects: Map<string, BucketObject>, slug: string, extensions: string[]): BucketObject | null {
  for (const ext of extensions) {
    const object = objects.get(`${GALLERY_PREFIX}${slug}.${ext}`);
    if (object) return object;
  }
  return null;
}

export const findVideo = (objects: Map<string, BucketObject>, slug: string) => find(objects, slug, VIDEO_EXTENSIONS);
export const findThumbnail = (objects: Map<string, BucketObject>, slug: string) => find(objects, slug, THUMBNAIL_EXTENSIONS);

/** Every file stored for a slug (any video or thumbnail extension). */
export function filesForSlug(objects: Map<string, BucketObject>, slug: string): string[] {
  return [...VIDEO_EXTENSIONS, ...THUMBNAIL_EXTENSIONS]
    .map((ext) => `${GALLERY_PREFIX}${slug}.${ext}`)
    .filter((key) => objects.has(key));
}

/**
 * After a new video or thumbnail is uploaded, older files of the same kind
 * under another extension must go, or the website could keep showing them
 * (it uses the first extension it finds).
 */
export function supersededFiles(objects: Map<string, BucketObject>, keptKey: string): string[] {
  const kept = parseFileKey(keptKey);
  if (!kept) return [];
  const extensions = kept.kind === "video" ? VIDEO_EXTENSIONS : THUMBNAIL_EXTENSIONS;
  return extensions
    .map((ext) => `${GALLERY_PREFIX}${kept.slug}.${ext}`)
    .filter((key) => key !== keptKey && objects.has(key));
}

/** A web address for a new video that no listed video and no stored file uses yet. */
export function uniqueSlug(title: string, manifest: GalleryEntry[], objects: Map<string, BucketObject>): string {
  const base = slugify(title) || "video";
  const taken = (slug: string) => manifest.some((e) => e.slug === slug) || filesForSlug(objects, slug).length > 0;
  if (!taken(base)) return base;
  for (let i = 2; ; i++) {
    const candidate = `${base}-${i}`;
    if (!taken(candidate)) return candidate;
  }
}

// ---------------------------------------------------------------------------
// Changes to the list

export type ListChange =
  | { type: "save"; slug: string; title: string; description: string }
  | { type: "move"; slug: string; direction: "up" | "down" }
  | { type: "unlist"; slug: string };

/** Applies one change to the latest list. Returns the new list. */
export function applyChange(
  manifest: GalleryEntry[],
  objects: Map<string, BucketObject>,
  change: ListChange,
): GalleryEntry[] {
  const next = manifest.map((e) => ({ ...e }));
  const index = next.findIndex((e) => e.slug === change.slug);
  switch (change.type) {
    case "save": {
      if (!findVideo(objects, change.slug)) {
        throw new GalleryInputError({ video: "The video file hasn't finished uploading. Please try publishing again." });
      }
      const entry = { slug: change.slug, title: change.title, description: change.description };
      if (index === -1) next.push(entry);
      else next[index] = entry;
      return next;
    }
    case "move": {
      if (index === -1) throw new GalleryInputError({ list: "That video is no longer on the list. Please reload." });
      const target = change.direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= next.length) return next;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    }
    case "unlist": {
      if (index === -1) return next;
      next.splice(index, 1);
      return next;
    }
  }
}

// ---------------------------------------------------------------------------
// What the editor shows

export type GalleryView = {
  videos: {
    slug: string;
    title: string;
    description: string;
    video: { key: string; size: number; etag: string } | null;
    thumbnail: { key: string; etag: string } | null;
  }[];
  /** Video files in the bucket that are not on the list (removed, or never finished publishing). */
  unlisted: { slug: string; video: { key: string; size: number; etag: string }; thumbnail: { key: string; etag: string } | null; uploaded: string }[];
};

export function galleryView(manifest: GalleryEntry[], objects: Map<string, BucketObject>): GalleryView {
  const listed = new Set(manifest.map((e) => e.slug));
  const pick = (o: BucketObject | null) => (o ? { key: o.key, size: o.size, etag: o.etag } : null);
  const videos = manifest.map((entry) => {
    const thumb = findThumbnail(objects, entry.slug);
    return { ...entry, video: pick(findVideo(objects, entry.slug)), thumbnail: thumb ? { key: thumb.key, etag: thumb.etag } : null };
  });
  const unlistedSlugs = new Set<string>();
  for (const key of objects.keys()) {
    const parsed = parseFileKey(key);
    if (parsed?.kind === "video" && !listed.has(parsed.slug)) unlistedSlugs.add(parsed.slug);
  }
  const unlisted = [...unlistedSlugs].sort().map((slug) => {
    const video = findVideo(objects, slug)!;
    const thumb = findThumbnail(objects, slug);
    return {
      slug,
      video: { key: video.key, size: video.size, etag: video.etag },
      thumbnail: thumb ? { key: thumb.key, etag: thumb.etag } : null,
      uploaded: video.uploaded,
    };
  });
  return { videos, unlisted };
}
