// Gallery part of the editor's API. Videos, thumbnails and the list
// (gallery/gallery.json) live in the R2 bucket bound as MEDIA, the same bucket
// the website's Gallery page reads; nothing here touches GitHub. The website
// picks up changes on its own within about 5 minutes.

import {
  applyChange,
  cacheControlFor,
  cleanEntryText,
  contentTypeFor,
  filesForSlug,
  galleryView,
  GALLERY_PREFIX,
  HISTORY_PREFIX,
  isValidSlug,
  MANIFEST_KEY,
  MAX_VIDEO_BYTES,
  PART_SIZE,
  parseFileKey,
  parseManifest,
  serializeManifest,
  supersededFiles,
  uniqueSlug,
  GalleryInputError,
  type BucketObject,
  type GalleryEntry,
  type ListChange,
} from "./gallery.ts";
import { StaleError } from "./catalog.ts";

export type GalleryEnv = { MEDIA: R2Bucket };
type Reply = (data: unknown, status?: number) => Response;

const bad = (message: string) => new GalleryInputError({ request: message });

async function listObjects(bucket: R2Bucket): Promise<Map<string, BucketObject>> {
  const objects = new Map<string, BucketObject>();
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix: GALLERY_PREFIX, cursor, limit: 1000 });
    for (const o of page.objects) {
      objects.set(o.key, { key: o.key, size: o.size, uploaded: o.uploaded.toISOString(), etag: o.etag });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return objects;
}

async function readManifest(bucket: R2Bucket) {
  const object = await bucket.get(MANIFEST_KEY);
  if (!object) return { entries: [] as GalleryEntry[], etag: null as string | null, text: null as string | null };
  const text = await object.text();
  return { entries: parseManifest(text), etag: object.etag, text };
}

/**
 * Applies a change to the latest list and writes it back only if nobody else
 * changed it in the meantime (otherwise it starts over). The previous list is
 * kept in gallery-history/ so a mistake can always be recovered.
 */
async function changeList(env: GalleryEnv, email: string, change: (entries: GalleryEntry[], objects: Map<string, BucketObject>) => GalleryEntry[]) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const [{ entries, etag, text }, objects] = await Promise.all([readManifest(env.MEDIA), listObjects(env.MEDIA)]);
    const next = change(entries, objects);
    const body = serializeManifest(next);
    if (text === body) return { entries: next, objects };
    const written = await env.MEDIA.put(MANIFEST_KEY, body, {
      httpMetadata: { contentType: "application/json; charset=utf-8", cacheControl: "no-cache" },
      ...(etag ? { onlyIf: { etagMatches: etag } } : {}),
    });
    if (written) {
      if (text) {
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        await env.MEDIA.put(`${HISTORY_PREFIX}${stamp}.json`, text, {
          httpMetadata: { contentType: "application/json; charset=utf-8" },
          customMetadata: { changedBy: email },
        });
      }
      return { entries: next, objects };
    }
  }
  throw new StaleError("The gallery was being changed somewhere else at the same moment.");
}

function requireSlug(value: unknown): string {
  if (!isValidSlug(value)) throw bad("That video could not be found. Please reload the page.");
  return value;
}

function requireKey(value: unknown, kind?: "video" | "thumbnail") {
  const parsed = parseFileKey(value);
  if (!parsed || (kind && parsed.kind !== kind)) throw bad("That file name is not allowed.");
  return { key: value as string, ...parsed };
}

function contentLength(request: Request): number {
  const length = Number(request.headers.get("Content-Length") ?? "0");
  if (!Number.isFinite(length) || length <= 0) throw bad("The upload was empty. Please try again.");
  if (length > PART_SIZE + 1024) throw bad("That piece of the upload was too large.");
  return length;
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const data = await request.json();
    if (data && typeof data === "object") return data as Record<string, unknown>;
  } catch {
    // fall through
  }
  throw bad("The request could not be read. Please reload the page.");
}

/** Streams a stored file, with Range support so videos can be previewed and seeked. */
async function serveFile(env: GalleryEnv, request: Request, key: string, extraHeaders: Record<string, string>): Promise<Response> {
  const object = await env.MEDIA.get(key, { range: request.headers });
  if (!object) return new Response("Not found", { status: 404, headers: extraHeaders });
  const headers = new Headers(extraHeaders);
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "private, max-age=60");
  let status = 200;
  const range = object.range as { offset?: number; length?: number; suffix?: number } | undefined;
  if (range && request.headers.has("Range")) {
    const offset = range.suffix !== undefined ? object.size - range.suffix : (range.offset ?? 0);
    const length = range.suffix !== undefined ? range.suffix : (range.length ?? object.size - offset);
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set("Content-Length", String(length));
    status = 206;
  } else {
    headers.set("Content-Length", String(object.size));
  }
  return new Response(object.body, { status, headers });
}

export async function handleGalleryApi(
  request: Request,
  env: GalleryEnv,
  email: string,
  reply: Reply,
  extraHeaders: Record<string, string>,
): Promise<Response> {
  const url = new URL(request.url);
  const route = `${request.method} ${url.pathname}`;

  switch (route) {
    case "GET /api/gallery": {
      const [{ entries }, objects] = await Promise.all([readManifest(env.MEDIA), listObjects(env.MEDIA)]);
      return reply({ ...galleryView(entries, objects), partSize: PART_SIZE, maxVideoBytes: MAX_VIDEO_BYTES });
    }

    case "GET /api/gallery/file": {
      const { key } = requireKey(url.searchParams.get("key"));
      return serveFile(env, request, key, extraHeaders);
    }

    case "POST /api/gallery/new-name": {
      const body = await readJson(request);
      const { title } = cleanEntryText({ title: body.title, description: "" });
      const [{ entries }, objects] = await Promise.all([readManifest(env.MEDIA), listObjects(env.MEDIA)]);
      return reply({ slug: uniqueSlug(title, entries, objects) });
    }

    case "POST /api/gallery/upload/start": {
      const body = await readJson(request);
      const target = requireKey(body.key);
      const size = Number(body.size);
      if (!Number.isFinite(size) || size <= 0) throw bad("The file is empty.");
      if (target.kind === "video" && size > MAX_VIDEO_BYTES) {
        throw new GalleryInputError({ video: "This video is larger than 5 GB. Please compress it (for example with HandBrake) and try again." });
      }
      if (target.kind === "thumbnail" && size > PART_SIZE) throw new GalleryInputError({ thumbnail: "This photo is too large." });
      if (size <= PART_SIZE) return reply({ mode: "single" });
      const upload = await env.MEDIA.createMultipartUpload(target.key, {
        httpMetadata: { contentType: contentTypeFor(target.ext), cacheControl: cacheControlFor(target.kind) },
      });
      return reply({ mode: "multipart", uploadId: upload.uploadId, partSize: PART_SIZE });
    }

    case "PUT /api/gallery/upload/single": {
      const target = requireKey(url.searchParams.get("key"));
      contentLength(request);
      const object = await env.MEDIA.put(target.key, await request.arrayBuffer(), {
        httpMetadata: { contentType: contentTypeFor(target.ext), cacheControl: cacheControlFor(target.kind) },
      });
      return reply({ etag: object?.etag, size: object?.size });
    }

    case "PUT /api/gallery/upload/part": {
      const target = requireKey(url.searchParams.get("key"), "video");
      const uploadId = url.searchParams.get("uploadId") ?? "";
      const partNumber = Number(url.searchParams.get("part"));
      if (!uploadId || !Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10000) throw bad("Upload piece not recognised.");
      contentLength(request);
      const upload = env.MEDIA.resumeMultipartUpload(target.key, uploadId);
      const part = await upload.uploadPart(partNumber, await request.arrayBuffer());
      return reply(part);
    }

    case "POST /api/gallery/upload/complete": {
      const body = await readJson(request);
      const target = requireKey(body.key, "video");
      if (typeof body.uploadId !== "string" || !Array.isArray(body.parts)) throw bad("Upload not recognised.");
      const parts = (body.parts as { partNumber: unknown; etag: unknown }[]).map((p) => ({
        partNumber: Number(p.partNumber),
        etag: String(p.etag),
      }));
      const object = await env.MEDIA.resumeMultipartUpload(target.key, body.uploadId).complete(parts);
      return reply({ etag: object.etag, size: object.size });
    }

    case "POST /api/gallery/upload/abort": {
      const body = await readJson(request);
      const target = requireKey(body.key, "video");
      if (typeof body.uploadId === "string") {
        await env.MEDIA.resumeMultipartUpload(target.key, body.uploadId).abort().catch(() => {});
      }
      return reply({ ok: true });
    }

    case "POST /api/gallery/save": {
      const body = await readJson(request);
      const slug = requireSlug(body.slug);
      const { title, description } = cleanEntryText(body);
      const uploaded = (Array.isArray(body.uploaded) ? body.uploaded : []).map((key) => {
        const target = requireKey(key);
        if (target.slug !== slug) throw bad("That file belongs to another video.");
        return target.key;
      });
      const { objects } = await changeList(env, email, (entries, objects) =>
        applyChange(entries, objects, { type: "save", slug, title, description }),
      );
      // Older copies under another extension would otherwise keep showing on the site.
      const stale = uploaded.flatMap((key) => (objects.has(key) ? supersededFiles(objects, key) : []));
      if (stale.length) await env.MEDIA.delete(stale);
      return reply({ ok: true, slug });
    }

    case "POST /api/gallery/move": {
      const body = await readJson(request);
      const slug = requireSlug(body.slug);
      if (body.direction !== "up" && body.direction !== "down") throw bad("Unknown direction.");
      const change: ListChange = { type: "move", slug, direction: body.direction };
      await changeList(env, email, (entries, objects) => applyChange(entries, objects, change));
      return reply({ ok: true });
    }

    case "POST /api/gallery/unlist": {
      const slug = requireSlug((await readJson(request)).slug);
      await changeList(env, email, (entries, objects) => applyChange(entries, objects, { type: "unlist", slug }));
      return reply({ ok: true });
    }

    case "POST /api/gallery/delete": {
      const slug = requireSlug((await readJson(request)).slug);
      const [{ entries }, objects] = await Promise.all([readManifest(env.MEDIA), listObjects(env.MEDIA)]);
      if (entries.some((e) => e.slug === slug)) {
        throw new GalleryInputError({ delete: "This video is still on the website. Remove it from the website first." });
      }
      const keys = filesForSlug(objects, slug);
      if (keys.length) await env.MEDIA.delete(keys);
      return reply({ ok: true, deleted: keys.length });
    }
  }

  return reply({ error: "Not found." }, 404);
}
