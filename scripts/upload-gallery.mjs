// Pushes media/gallery/ (videos, thumbnails and gallery.json) to the
// gallery/ folder of the Cloudflare R2 bucket that the website reads from.
//
//   npm run gallery:push              upload new or changed files
//   npm run gallery:push -- --dry-run show what would be uploaded
//   npm run gallery:push -- --force   re-upload everything
//
// Reads R2_* credentials from .env.local (see .env.example). Nothing is ever
// deleted from the bucket. See media/gallery/README.md.

import fs from "node:fs";
import path from "node:path";
import { ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";

const SOURCE_DIR = path.join(process.cwd(), "media", "gallery");
const PREFIX = "gallery/";
const MANIFEST = "gallery.json";

const VIDEO_TYPES = { mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };
const IMAGE_TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const force = args.has("--force");

// Environment variables win over .env.local, which wins over .env.
for (const file of [".env.local", ".env"]) {
  if (fs.existsSync(file)) process.loadEnvFile(file);
}

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
const missing = Object.entries({ R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET })
  .filter(([, value]) => !value)
  .map(([name]) => name);
if (missing.length > 0) {
  fail(`Missing ${missing.join(", ")} in .env.local. Copy them from .env.example and fill them in.`);
}

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function describe(file) {
  const ext = path.extname(file).slice(1).toLowerCase();
  if (file === MANIFEST) {
    return { kind: "manifest", contentType: "application/json", cacheControl: "no-cache" };
  }
  if (VIDEO_TYPES[ext]) {
    // The site adds ?v=<etag> to video URLs, so each version can be cached forever.
    return { kind: "video", contentType: VIDEO_TYPES[ext], cacheControl: "public, max-age=31536000, immutable" };
  }
  if (IMAGE_TYPES[ext]) {
    return { kind: "thumbnail", contentType: IMAGE_TYPES[ext], cacheControl: "public, max-age=86400" };
  }
  return null;
}

function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

// 1. Collect local files and check the manifest before touching the bucket.
if (!fs.existsSync(SOURCE_DIR)) fail(`Folder not found: ${SOURCE_DIR}`);

const localFiles = fs
  .readdirSync(SOURCE_DIR, { withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => {
    const info = describe(entry.name);
    if (!info) return null;
    const stat = fs.statSync(path.join(SOURCE_DIR, entry.name));
    return { name: entry.name, key: PREFIX + entry.name, size: stat.size, mtime: stat.mtime, ...info };
  })
  .filter(Boolean);

if (!localFiles.some((file) => file.kind === "manifest")) {
  fail(`${MANIFEST} is missing from media/gallery/.`);
}

let manifest;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(SOURCE_DIR, MANIFEST), "utf-8"));
  if (!Array.isArray(manifest)) throw new Error("the file must be a JSON list: [ {...}, {...} ]");
} catch (error) {
  fail(`${MANIFEST} is not valid JSON, so nothing was uploaded.\n  ${error.message}`);
}

// 2. See what is already in the bucket.
const client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

const remote = new Map();
try {
  let token;
  do {
    const page = await client.send(
      new ListObjectsV2Command({ Bucket: R2_BUCKET, Prefix: PREFIX, ContinuationToken: token }),
    );
    for (const object of page.Contents ?? []) remote.set(object.Key, object);
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
} catch (error) {
  fail(`Could not read bucket "${R2_BUCKET}": ${error.message}\n  Check the R2_* values in .env.local.`);
}

// 3. Decide what to upload. The manifest is tiny and always re-sent; other
// files are skipped when the bucket already has the same size, uploaded
// after the local file was last changed.
const isUpToDate = (file) => {
  const existing = remote.get(file.key);
  return Boolean(existing) && existing.Size === file.size && existing.LastModified >= file.mtime;
};
const toUpload = localFiles
  .filter((file) => force || file.kind === "manifest" || !isUpToDate(file))
  // Media first, manifest last, so the site never lists a video mid-upload.
  .sort((a, b) => (a.kind === "manifest") - (b.kind === "manifest"));

// 4. Warn about entries that won't show on the site.
const available = new Set([...remote.keys(), ...localFiles.map((file) => file.key)]);
const hasVideo = (slug) => Object.keys(VIDEO_TYPES).some((ext) => available.has(`${PREFIX}${slug}.${ext}`));
const slugs = new Set(manifest.map((entry) => entry?.slug));
for (const entry of manifest) {
  if (typeof entry?.slug !== "string" || typeof entry?.title !== "string" || typeof entry?.description !== "string") {
    console.warn(`! Skipped by the site: every entry needs "slug", "title" and "description": ${JSON.stringify(entry)}`);
  } else if (!hasVideo(entry.slug)) {
    console.warn(`! "${entry.slug}" has no video yet (expected ${entry.slug}.mp4), so it won't show on the site.`);
  }
}
for (const file of localFiles) {
  if (file.kind === "video" && !slugs.has(path.parse(file.name).name)) {
    console.warn(`! ${file.name} has no entry in ${MANIFEST}, so it won't show on the site.`);
  }
}

// 5. Upload.
const skipped = localFiles.length - toUpload.length;
console.log(
  `\n${toUpload.length} file(s) to upload to ${R2_BUCKET}/${PREFIX}` +
    (skipped ? `, ${skipped} already up to date` : "") +
    (dryRun ? " (dry run)" : "") +
    "\n",
);

for (const file of toUpload) {
  const label = `${file.name} (${formatBytes(file.size)})`;
  if (dryRun) {
    console.log(`  would upload ${label}`);
    continue;
  }

  const upload = new Upload({
    client,
    // Files over 16 MB go up in 16 MB parts, 4 at a time, so large videos
    // upload quickly and a dropped part is retried on its own.
    partSize: 16 * 1024 * 1024,
    queueSize: 4,
    params: {
      Bucket: R2_BUCKET,
      Key: file.key,
      Body: fs.createReadStream(path.join(SOURCE_DIR, file.name)),
      ContentType: file.contentType,
      CacheControl: file.cacheControl,
    },
  });
  upload.on("httpUploadProgress", ({ loaded }) => {
    if (loaded && file.size) {
      process.stdout.write(`\r  uploading ${label} ${Math.floor((loaded / file.size) * 100)}%   `);
    }
  });

  try {
    await upload.done();
    process.stdout.write(`\r  ✔ ${label}                    \n`);
  } catch (error) {
    process.stdout.write("\n");
    fail(`Upload of ${file.name} failed: ${error.message}\n  Run the command again; files that already finished are skipped.`);
  }
}

console.log(
  dryRun
    ? "\nDry run only, nothing was uploaded.\n"
    : "\nDone. The Gallery page picks up changes within 5 minutes, no redeploy needed.\n",
);
