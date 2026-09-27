import { S3Client } from "@aws-sdk/client-s3";

/**
 * Cloudflare R2 connection for the video gallery.
 *
 * Gallery videos, their thumbnails and the gallery.json manifest live in an
 * R2 bucket under GALLERY_PREFIX instead of in git. The site reads the bucket
 * through R2's S3-compatible API (server-side only, credentials never reach
 * the browser) and hands visitors the bucket's public CDN URLs.
 *
 * Setup and env vars: see .env.example and media/gallery/README.md.
 */

/** "Folder" inside the bucket that holds everything the gallery uses. */
export const GALLERY_PREFIX = "gallery/";

export type R2Connection = {
  client: S3Client;
  bucket: string;
  /** Public base URL of the bucket, without a trailing slash. */
  publicUrl: string;
};

let cachedClient: S3Client | null = null;

/**
 * Returns the R2 connection, or null when any R2_* env var is missing, so
 * that a checkout without credentials still builds and runs (the gallery
 * just renders its empty state).
 */
export function getR2(): R2Connection | null {
  const {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET,
    R2_PUBLIC_URL,
  } = process.env;

  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET ||
    !R2_PUBLIC_URL
  ) {
    return null;
  }

  cachedClient ??= new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
    // Fail fast instead of hanging a page render if R2 is unreachable.
    requestHandler: { connectionTimeout: 5_000, requestTimeout: 15_000 },
  });

  return {
    client: cachedClient,
    bucket: R2_BUCKET,
    publicUrl: R2_PUBLIC_URL.replace(/\/+$/, ""),
  };
}

/** Public (CDN) URL for an object key, with each path segment URL-encoded. */
export function publicObjectUrl(publicUrl: string, key: string): string {
  return `${publicUrl}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
