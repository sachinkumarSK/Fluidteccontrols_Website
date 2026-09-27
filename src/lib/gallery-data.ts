import { GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";

import { resolveImage } from "@/lib/image-source";
import {
  GALLERY_PREFIX,
  getR2,
  publicObjectUrl,
  type R2Connection,
} from "@/lib/r2";

export type GalleryVideo = {
  slug: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail: string | null;
};

type ManifestEntry = { slug: string; title: string; description: string };

const VIDEO_EXTENSIONS = ["mp4", "webm", "mov"];
const THUMBNAIL_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"];
const MANIFEST_KEY = `${GALLERY_PREFIX}gallery.json`;

/** Every object under GALLERY_PREFIX, as key -> ETag (quotes stripped). */
async function listGalleryObjects({ client, bucket }: R2Connection) {
  const objects = new Map<string, string>();
  let continuationToken: string | undefined;

  do {
    const page = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: GALLERY_PREFIX,
        ContinuationToken: continuationToken,
      }),
    );
    for (const object of page.Contents ?? []) {
      if (object.Key) objects.set(object.Key, (object.ETag ?? "").replaceAll('"', ""));
    }
    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);

  return objects;
}

async function readManifest({ client, bucket }: R2Connection): Promise<ManifestEntry[]> {
  const response = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: MANIFEST_KEY }),
  );
  const raw = (await response.Body?.transformToString("utf-8")) ?? "";

  // Invalid JSON throws on purpose: at runtime that keeps the last good
  // version of the page instead of blanking the gallery (see below).
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`${MANIFEST_KEY} must contain a JSON array`);
  }
  return parsed.filter(
    (entry): entry is ManifestEntry =>
      typeof entry?.slug === "string" &&
      typeof entry?.title === "string" &&
      typeof entry?.description === "string",
  );
}

function findKey(objects: Map<string, string>, slug: string, extensions: string[]) {
  for (const ext of extensions) {
    const key = `${GALLERY_PREFIX}${slug}.${ext}`;
    if (objects.has(key)) return key;
  }
  return null;
}

async function loadFromR2(r2: R2Connection): Promise<GalleryVideo[]> {
  const objects = await listGalleryObjects(r2);
  if (!objects.has(MANIFEST_KEY)) return [];

  const manifest = await readManifest(r2);

  return manifest
    .map((entry): GalleryVideo | null => {
      const videoKey = findKey(objects, entry.slug, VIDEO_EXTENSIONS);
      if (!videoKey) return null;

      // ?v=<etag> changes whenever the file is replaced, so browsers and the
      // Cloudflare edge can cache each version forever without going stale.
      const version = encodeURIComponent(objects.get(videoKey) ?? "");
      const videoUrl = `${publicObjectUrl(r2.publicUrl, videoKey)}?v=${version}`;

      const thumbnailKey = findKey(objects, entry.slug, THUMBNAIL_EXTENSIONS);
      const thumbnail = thumbnailKey
        ? publicObjectUrl(r2.publicUrl, thumbnailKey)
        : resolveImage(`images/gallery/${entry.slug}`);

      return { ...entry, videoUrl, thumbnail };
    })
    .filter((video): video is GalleryVideo => video !== null);
}

/**
 * Reads the gallery from the Cloudflare R2 bucket: gallery/gallery.json gives
 * the order, title and description of each video, and an entry only shows up
 * once gallery/<slug>.(mp4|webm|mov) exists in the bucket. A thumbnail is
 * taken from gallery/<slug>.(jpg|jpeg|png|webp|avif) in the bucket, falling
 * back to public/images/gallery/<slug>.* in the repo.
 * See media/gallery/README.md.
 */
export async function getGalleryVideos(): Promise<GalleryVideo[]> {
  const r2 = getR2();
  if (!r2) {
    console.warn(
      "[gallery] R2_* env vars are not set, so the gallery is empty. See .env.example.",
    );
    return [];
  }

  try {
    return await loadFromR2(r2);
  } catch (error) {
    // During `next build`, an unreachable bucket shouldn't fail the whole
    // deploy: ship an empty gallery and let the next revalidation fill it.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("[gallery] Could not read the R2 bucket during build:", error);
      return [];
    }
    // At runtime, rethrowing makes Next.js keep serving the last good
    // version of the page and retry on the next request.
    throw error;
  }
}
