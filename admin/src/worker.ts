// Product editor for fluidteccontrols.com, running as a Cloudflare Worker at
// admin.fluidteccontrols.com behind Cloudflare Access. It serves the editor
// page (public/) and a small JSON API that turns each "Publish" into one
// commit on the website's GitHub branch; Hostinger then redeploys the site.

import { authenticate } from "./auth.ts";
import {
  catalogView,
  IMAGE_EXTENSIONS,
  planDelete,
  planRevert,
  planSave,
  StaleError,
  ValidationError,
  type Category,
  type Plan,
  type ProductRef,
  type RepoFiles,
  type SaveRequest,
} from "./catalog.ts";
import { GitHub, GitHubError } from "./github.ts";
import { GalleryInputError } from "./gallery.ts";
import { handleGalleryApi } from "./gallery-api.ts";

export interface Env {
  ASSETS: Fetcher;
  /** The R2 bucket the website's Gallery page reads (videos, thumbnails, gallery.json). */
  MEDIA: R2Bucket;
  GITHUB_TOKEN: string;
  GITHUB_OWNER: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH: string;
  PRODUCTS_PATH: string;
  PRODUCT_IMAGES_DIR: string;
  SITE_URL: string;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  ALLOWED_EMAILS?: string;
  /** Local development only (see .dev.vars.example). */
  DEV_AUTH_EMAIL?: string;
  /** Local end-to-end test only. */
  GITHUB_API_BASE?: string;
}

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const EDITOR_MARK = "Admin:";

// ---------------------------------------------------------------------------
// Responses

function securityHeaders(env: Env): Record<string, string> {
  let siteOrigin = "";
  try {
    siteOrigin = new URL(env.SITE_URL).origin;
  } catch {
    // leave empty
  }
  return {
    "Content-Security-Policy": [
      "default-src 'self'",
      `img-src 'self' blob: data: ${siteOrigin}`.trim(),
      "style-src 'self'",
      "script-src 'self'",
      "connect-src 'self'",
      "media-src 'self' blob:",
      "frame-ancestors 'none'",
      "base-uri 'none'",
      "form-action 'self'",
    ].join("; "),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "DENY",
  };
}

function json(env: Env, data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...securityHeaders(env) },
  });
}

function withHeaders(response: Response, headers: Record<string, string>): Response {
  const copy = new Response(response.body, response);
  for (const [key, value] of Object.entries(headers)) copy.headers.set(key, value);
  return copy;
}

function errorResponse(env: Env, error: unknown): Response {
  if (error instanceof GalleryInputError) {
    return json(env, { error: error.message, fields: error.fields }, 400);
  }
  if (error instanceof ValidationError) {
    return json(env, { error: error.message, fields: error.fields }, 400);
  }
  if (error instanceof StaleError) {
    return json(env, { error: `${error.message} Please go back to the product list and try again.`, stale: true }, 409);
  }
  if (error instanceof GitHubError) {
    console.error(error.message);
    if (error.status === 401) {
      return json(env, { error: "The editor's GitHub key has expired or was removed. The website developer needs to renew it (see admin/README.md)." }, 502);
    }
    if (error.status === 403 || error.status === 404) {
      return json(env, { error: "The editor's GitHub key isn't allowed to change the website's files. The website developer needs to check it (see admin/README.md)." }, 502);
    }
    return json(env, { error: "GitHub didn't respond properly. Please try again in a minute." }, 502);
  }
  console.error(error);
  return json(env, { error: "Something went wrong. Please try again in a minute." }, 500);
}

// ---------------------------------------------------------------------------
// Reading and publishing

type Snapshot = { head: string; treeSha: string; files: RepoFiles; catalog: Category[] };

function github(env: Env): GitHub {
  return new GitHub({
    token: env.GITHUB_TOKEN,
    owner: env.GITHUB_OWNER,
    repo: env.GITHUB_REPO,
    branch: env.GITHUB_BRANCH,
    apiBase: env.GITHUB_API_BASE,
  });
}

async function loadSnapshot(gh: GitHub, env: Env): Promise<Snapshot> {
  const head = await gh.headSha();
  const commit = await gh.commit(head);
  const files = await gh.files(commit.treeSha);
  const productsSha = files.get(env.PRODUCTS_PATH);
  if (!productsSha) throw new Error(`${env.PRODUCTS_PATH} was not found on branch ${env.GITHUB_BRANCH}.`);
  const catalog = JSON.parse(await gh.blobText(productsSha)) as Category[];
  return { head, treeSha: commit.treeSha, files, catalog };
}

/**
 * Builds the change on top of the latest commit and moves the branch to it.
 * If someone else pushed in between, it starts again from their commit, so
 * nobody's work is ever overwritten.
 */
async function publish(
  gh: GitHub,
  env: Env,
  email: string,
  makePlan: (snapshot: Snapshot) => Plan | null,
): Promise<{ commit: string; plan: Plan } | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const snapshot = await loadSnapshot(gh, env);
    const plan = makePlan(snapshot);
    if (!plan) return null;
    const tree = await gh.createTree(snapshot.treeSha, plan.entries);
    const commit = await gh.createCommit(
      `${plan.message}\n\nEdited by ${email} using the product editor.`,
      tree,
      snapshot.head,
      { name: "Product editor", email },
    );
    if (await gh.fastForward(commit)) return { commit, plan };
  }
  throw new StaleError("The website was being updated by someone else at the same moment.");
}

// ---------------------------------------------------------------------------
// API

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const data = await request.json();
    if (data && typeof data === "object") return data as Record<string, unknown>;
  } catch {
    // fall through
  }
  throw new ValidationError({ request: "The request could not be read. Please reload the page." });
}

function productRef(value: unknown): ProductRef {
  const v = (value ?? {}) as Record<string, unknown>;
  if (typeof v.category !== "string" || typeof v.slug !== "string" || !Number.isInteger(v.index)) {
    throw new ValidationError({ request: "The request could not be read. Please reload the page." });
  }
  return { category: v.category, slug: v.slug, index: v.index as number };
}

function productUrl(env: Env, category: string, slug: string): string {
  return `${env.SITE_URL.replace(/\/+$/, "")}/products/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`;
}

async function handleApi(request: Request, env: Env, email: string): Promise<Response> {
  const url = new URL(request.url);
  const route = `${request.method} ${url.pathname}`;
  const gh = github(env);

  if (request.method !== "GET" && request.method !== "HEAD") {
    // Blocks other websites from making the signed-in browser post here.
    const origin = request.headers.get("Origin");
    if (request.headers.get("X-Requested-With") !== "product-editor" || (origin && origin !== url.origin)) {
      return json(env, { error: "Request blocked." }, 403);
    }
  }

  if (url.pathname === "/api/gallery" || url.pathname.startsWith("/api/gallery/")) {
    return handleGalleryApi(request, env, email, (data, status) => json(env, data, status), securityHeaders(env));
  }

  switch (route) {
    case "GET /api/session":
      return json(env, { email, siteUrl: env.SITE_URL, branch: env.GITHUB_BRANCH });

    case "GET /api/catalog": {
      const snapshot = await loadSnapshot(gh, env);
      return json(env, { head: snapshot.head, ...catalogView(snapshot.catalog, snapshot.files, env.PRODUCT_IMAGES_DIR) });
    }

    case "GET /api/image": {
      const sha = url.searchParams.get("sha") ?? "";
      const ext = url.searchParams.get("ext") ?? "";
      if (!/^[0-9a-f]{40}$/.test(sha) || !(IMAGE_EXTENSIONS as readonly string[]).includes(ext)) {
        return json(env, { error: "Unknown photo." }, 400);
      }
      const blob = await gh.blobResponse(sha);
      const type = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : `image/${ext}`;
      return new Response(blob.body, {
        headers: { "Content-Type": type, "Cache-Control": "private, max-age=31536000, immutable", ...securityHeaders(env) },
      });
    }

    case "POST /api/upload": {
      const length = Number(request.headers.get("Content-Length") ?? "0");
      if (!request.body || !length) return json(env, { error: "The photo was empty." }, 400);
      if (length > MAX_UPLOAD_BYTES) return json(env, { error: "This photo is too large. Please use a smaller photo." }, 413);
      if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) {
        return json(env, { error: "The photo could not be read." }, 400);
      }
      // Stream the body straight to GitHub without parsing it: the page already
      // sent it in GitHub's {"content": base64, "encoding": "base64"} shape.
      const { readable, writable } = new FixedLengthStream(length);
      const piping = request.body.pipeTo(writable);
      const sha = await gh.createBlobFromJsonStream(readable);
      await piping;
      return json(env, { sha });
    }

    case "POST /api/save": {
      const body = await readJson(request);
      const save: SaveRequest = {
        original: body.original == null ? null : productRef(body.original),
        category: typeof body.category === "string" ? body.category : "",
        product: body.product as SaveRequest["product"],
        images: body.images == null ? null : (body.images as SaveRequest["images"]),
      };
      const result = await publish(gh, env, email, (s) =>
        planSave(s.catalog, s.files, save, env.PRODUCT_IMAGES_DIR, env.PRODUCTS_PATH),
      );
      if (!result) return json(env, { ok: true, nothingChanged: true });
      return json(env, {
        ok: true,
        commit: result.commit,
        category: result.plan.category,
        slug: result.plan.slug,
        url: productUrl(env, result.plan.category, result.plan.slug),
      });
    }

    case "POST /api/delete": {
      const ref = productRef(await readJson(request));
      const result = await publish(gh, env, email, (s) =>
        planDelete(s.catalog, s.files, ref, env.PRODUCT_IMAGES_DIR, env.PRODUCTS_PATH),
      );
      return json(env, { ok: true, commit: result?.commit });
    }

    case "GET /api/history": {
      const commits = await gh.recentCommits(15);
      return json(env, {
        changes: commits.map((c, i) => {
          const title = c.message.split("\n")[0];
          const byEditor = title.startsWith(EDITOR_MARK);
          return {
            sha: c.sha,
            date: c.date,
            who: byEditor ? c.authorEmail : `${c.authorName} (website code)`,
            title: byEditor ? title.slice(EDITOR_MARK.length).trim() : title,
            byEditor,
            canUndo: i === 0 && byEditor && !title.startsWith(`${EDITOR_MARK} undo`) && c.parents.length === 1,
          };
        }),
      });
    }

    case "POST /api/undo": {
      const body = await readJson(request);
      const head = await gh.headSha();
      if (body.sha !== head) {
        throw new StaleError("Something else was saved after that change, so it can no longer be undone here.");
      }
      const last = await gh.commit(head);
      const title = last.message.split("\n")[0];
      if (!title.startsWith(EDITOR_MARK) || title.startsWith(`${EDITOR_MARK} undo`) || last.parents.length !== 1) {
        throw new ValidationError({ undo: "Only the most recent change made in the product editor can be undone." });
      }
      const parent = await gh.commit(last.parents[0]);
      const [headFiles, parentFiles] = await Promise.all([gh.files(last.treeSha), gh.files(parent.treeSha)]);
      const tree = await gh.createTree(last.treeSha, planRevert(parentFiles, headFiles));
      const commit = await gh.createCommit(
        `${EDITOR_MARK} undo "${title.slice(EDITOR_MARK.length).trim()}"\n\nUndone by ${email} using the product editor.`,
        tree,
        head,
        { name: "Product editor", email },
      );
      if (!(await gh.fastForward(commit))) {
        throw new StaleError("Something else was saved at the same moment, so the undo was not applied.");
      }
      return json(env, { ok: true, commit });
    }
  }

  return json(env, { error: "Not found." }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // The editor moved from admin.fluidteccontrols.in. That address is no
    // longer behind Access and only ever sends visitors to the new one.
    const requestUrl = new URL(request.url);
    if (requestUrl.hostname === "admin.fluidteccontrols.in") {
      requestUrl.hostname = "admin.fluidteccontrols.com";
      return Response.redirect(requestUrl.toString(), 301);
    }

    const auth = await authenticate(request, {
      teamDomain: env.ACCESS_TEAM_DOMAIN,
      audience: env.ACCESS_AUD,
      allowedEmails: env.ALLOWED_EMAILS,
      devEmail: env.DEV_AUTH_EMAIL,
    });
    if (!auth.ok) {
      return new Response(auth.message, {
        status: auth.status,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      });
    }

    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env, auth.email);
      } catch (error) {
        return errorResponse(env, error);
      }
    }
    const asset = await env.ASSETS.fetch(request);
    return withHeaders(asset, { ...securityHeaders(env), "Cache-Control": "no-cache" });
  },
} satisfies ExportedHandler<Env>;
