// Pushes media/gallery/ (videos, thumbnails and gallery.json) to the
// gallery/ folder of the Cloudflare R2 bucket that the website reads from.
//
//   npm run gallery:pull              copy the current list from the bucket into gallery.json
//   npm run gallery:push              upload new or changed files
//   npm run gallery:push -- --dry-run show what would be uploaded
//   npm run gallery:push -- --force   re-upload everything
//
// The product editor's Gallery tab also changes the list in the bucket, so the
// bucket's gallery.json is the master copy and isn't kept in Git. If your
// media/gallery/gallery.json is missing, it's downloaded first. Your
// gallery.json is only uploaded when the bucket's list hasn't changed since
// you last pulled or pushed; otherwise run gallery:pull first (or pass
// --overwrite-list to replace it).
//
// Reads R2_* credentials from .env.local (see .env.example). Nothing is ever
// deleted from the bucket. See media/gallery/README.md.

import fs from "node:fs";
import path from "node:path";
import { GetObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";

const SOURCE_DIR = path.join(process.cwd(), "media", "gallery");
const PREFIX = "gallery/";
const MANIFEST = "gallery.json";
const MANIFEST_KEY = PREFIX + MANIFEST;
// ETag of the bucket's list when we last pulled or pushed it (git-ignored).
const SYNC_FILE = path.join(SOURCE_DIR, ".remote-etag");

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
const pull = args.has("--pull");
const overwriteList = args.has("--overwrite-list");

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

const client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});

/** The bucket's gallery.json as { text, etag }, or null if there is none yet. */
async function readRemoteList() {
  try {
    const res = await client.send(new GetObjectCommand({ Bucket: R2_BUCKET, Key: MANIFEST_KEY }));
    return { text: await res.Body.transformToString("utf-8"), etag: (res.ETag ?? "").replaceAll('"', "") };
  } catch (error) {
    if (error.name === "NoSuchKey" || error.$metadata?.httpStatusCode === 404) return null;
    throw error;
  }
}

const sameList = (a, b) => {
  try {
    return JSON.stringify(JSON.parse(a)) === JSON.stringify(JSON.parse(b));
  } catch {
    return false;
  }
};

/** Copies the bucket's list into media/gallery/gallery.json. */
async function pullList() {
  const remoteList = await readRemoteList().catch((error) => fail(`Could not read the gallery list: ${error.message}`));
  if (!remoteList) {
    fail(`The bucket has no gallery list yet. Create media/gallery/${MANIFEST} (a JSON list) and push it.`);
  }
  fs.writeFileSync(path.join(SOURCE_DIR, MANIFEST), remoteList.text);
  fs.writeFileSync(SYNC_FILE, remoteList.etag);
  console.log(`\nUpdated media/gallery/${MANIFEST} from the bucket (${JSON.parse(remoteList.text).length} videos).\n`);
}

if (pull) {
  await pullList();
  process.exit(0);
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
// The list isn't in Git, so a fresh clone starts from the bucket's copy.
if (!fs.existsSync(path.join(SOURCE_DIR, MANIFEST))) await pullList();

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

// 3. Decide what to upload. Media files are skipped when the bucket already
// has the same size, uploaded after the local file was last changed. The list
// is only sent when it differs and the bucket's copy hasn't been changed
// elsewhere (the product editor) since our last pull or push.
const localListText = fs.readFileSync(path.join(SOURCE_DIR, MANIFEST), "utf-8");
const remoteList = await readRemoteList().catch((error) => fail(`Could not read the gallery list: ${error.message}`));
const lastSynced = fs.existsSync(SYNC_FILE) ? fs.readFileSync(SYNC_FILE, "utf-8").trim() : null;
let sendList = true;
if (remoteList && sameList(remoteList.text, localListText)) {
  sendList = false;
  if (!dryRun) fs.writeFileSync(SYNC_FILE, remoteList.etag);
} else if (remoteList && remoteList.etag !== lastSynced && !overwriteList) {
  sendList = false;
  console.warn(
    `\n! The gallery list was changed in the product editor since you last pulled it,\n` +
      `  so your ${MANIFEST} will NOT be uploaded (video files still will be).\n` +
      `  Run "npm run gallery:pull", add your entries again, then push again.\n` +
      `  (Or add --overwrite-list to replace the editor's list with yours.)`,
  );
}

const isUpToDate = (file) => {
  const existing = remote.get(file.key);
  return Boolean(existing) && existing.Size === file.size && existing.LastModified >= file.mtime;
};
const toUpload = localFiles
  .filter((file) => (file.kind === "manifest" ? sendList : force || !isUpToDate(file)))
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
    const result = await upload.done();
    if (file.kind === "manifest" && result.ETag) fs.writeFileSync(SYNC_FILE, result.ETag.replaceAll('"', ""));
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
