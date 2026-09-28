// In-memory stand-in for the parts of the GitHub REST API the product editor
// uses, seeded with the real website's products.json and product photos.
// Used only by the local end-to-end test; never deployed.
//
//   node test/mock-github.mjs <website-root> [port]
//
// Extra test-only routes:
//   GET  /__test/files          -> { path: blobSha } at the branch head
//   GET  /__test/file?path=...  -> raw file at the branch head
//   GET  /__test/log            -> commit titles from the head backwards
//   POST /__test/race-once      -> next branch update fails as if someone pushed first
//   POST /__test/external-commit-> commits a README change "from someone else"
//   GET  /cdn-cgi/access/certs  -> JWKS for the fake Cloudflare Access sign-in
//   POST /__test/sign           -> { email, aud } signed like a Cloudflare Access token

import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const ROOT = process.argv[2];
const PORT = Number(process.argv[3] ?? 8790);
const OWNER = "sachinkumarSK";
const REPO = "Fluidteccontrols_webpage";
const BRANCH = "master";
const TOKEN = "test-token";
const ISSUER = `http://127.0.0.1:${PORT}`;

const blobs = new Map(); // sha -> Buffer
const trees = new Map(); // sha -> Map(path -> blob sha)
const commits = new Map(); // sha -> { tree, parents, message, author }
const refs = new Map(); // branch -> commit sha
let raceOnce = false;

const hash = (...parts) => crypto.createHash("sha1").update(parts.join("\u0000")).digest("hex");
const putBlob = (buf) => {
  const sha = crypto.createHash("sha1").update(`blob ${buf.length}\u0000`).update(buf).digest("hex");
  blobs.set(sha, buf);
  return sha;
};
const putTree = (map) => {
  const sha = hash("tree", JSON.stringify([...map.entries()].sort()));
  trees.set(sha, new Map(map));
  return sha;
};
const putCommit = (commit) => {
  const sha = hash("commit", JSON.stringify(commit), String(commits.size));
  commits.set(sha, commit);
  return sha;
};

// Seed from the real website files.
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const seed = new Map();
for (const file of [path.join(ROOT, "src/content/products.json"), path.join(ROOT, "README.md"), ...walk(path.join(ROOT, "public/images/products"))]) {
  seed.set(path.relative(ROOT, file).split(path.sep).join("/"), putBlob(fs.readFileSync(file)));
}
refs.set(BRANCH, putCommit({ tree: putTree(seed), parents: [], message: "Initial commit", author: { name: "Developer", email: "dev@example.com", date: new Date(Date.now() - 86400000).toISOString() } }));

function externalCommit(message = "Developer changed the README") {
  const head = refs.get(BRANCH);
  const files = new Map(trees.get(commits.get(head).tree));
  files.set("README.md", putBlob(Buffer.from(`${message} at ${Date.now()}\n`)));
  refs.set(BRANCH, putCommit({ tree: putTree(files), parents: [head], message, author: { name: "Developer", email: "dev@example.com", date: new Date().toISOString() } }));
}

function isAncestor(ancestor, sha) {
  const seen = new Set();
  const stack = [sha];
  while (stack.length) {
    const s = stack.pop();
    if (s === ancestor) return true;
    if (seen.has(s)) continue;
    seen.add(s);
    stack.push(...(commits.get(s)?.parents ?? []));
  }
  return false;
}

// Fake Cloudflare Access signing keys.
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const KID = "test-key";
const jwk = { ...publicKey.export({ format: "jwk" }), kid: KID, alg: "RS256", use: "sig" };
const b64url = (buf) => Buffer.from(buf).toString("base64url");
function signAccessToken({ email, aud }) {
  const header = b64url(JSON.stringify({ alg: "RS256", kid: KID, typ: "JWT" }));
  const now = Math.floor(Date.now() / 1000);
  const payload = b64url(JSON.stringify({ aud: [aud], email, iss: ISSUER, iat: now, exp: now + 3600, sub: "test" }));
  const signature = crypto.sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), privateKey);
  return `${header}.${payload}.${b64url(signature)}`;
}

// HTTP plumbing.
const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
const send = (res, status, data, type = "application/json") => {
  const body = Buffer.isBuffer(data) ? data : Buffer.from(typeof data === "string" ? data : JSON.stringify(data));
  res.writeHead(status, { "Content-Type": type, "Content-Length": body.length });
  res.end(body);
};
const fail = (res, status, message) => send(res, status, { message });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, ISSUER);
  const p = url.pathname;
  try {
    // Test helpers and fake Access keys (no GitHub auth).
    if (p === "/cdn-cgi/access/certs") return send(res, 200, { keys: [jwk] });
    if (p === "/__test/sign") return send(res, 200, { token: signAccessToken(JSON.parse((await readBody(req)).toString())) });
    const headFiles = () => trees.get(commits.get(refs.get(BRANCH)).tree);
    if (p === "/__test/files") return send(res, 200, Object.fromEntries(headFiles()));
    if (p === "/__test/file") {
      const sha = headFiles().get(url.searchParams.get("path"));
      return sha ? send(res, 200, blobs.get(sha), "application/octet-stream") : fail(res, 404, "Not Found");
    }
    if (p === "/__test/log") {
      const out = [];
      for (let s = refs.get(BRANCH); s; s = commits.get(s).parents[0]) out.push(commits.get(s).message.split("\n")[0]);
      return send(res, 200, out);
    }
    if (p === "/__test/race-once") {
      raceOnce = true;
      return send(res, 200, { ok: true });
    }
    if (p === "/__test/external-commit") {
      externalCommit();
      return send(res, 200, { ok: true });
    }

    // GitHub API.
    if (req.headers.authorization !== `Bearer ${TOKEN}`) return fail(res, 401, "Bad credentials");
    if (!req.headers["user-agent"]) return fail(res, 403, "User-Agent required");
    const prefix = `/repos/${OWNER}/${REPO}`;
    if (!p.startsWith(prefix)) return fail(res, 404, "Not Found");
    const route = p.slice(prefix.length);
    const raw = (req.headers.accept ?? "").includes("raw");
    let m;

    if (req.method === "GET" && (m = route.match(/^\/git\/ref\/heads\/(.+)$/))) {
      const sha = refs.get(decodeURIComponent(m[1]));
      return sha ? send(res, 200, { ref: `refs/heads/${m[1]}`, object: { sha, type: "commit" } }) : fail(res, 404, "Not Found");
    }
    if (req.method === "GET" && (m = route.match(/^\/git\/commits\/([0-9a-f]{40})$/))) {
      const c = commits.get(m[1]);
      if (!c) return fail(res, 404, "Not Found");
      return send(res, 200, { sha: m[1], tree: { sha: c.tree }, parents: c.parents.map((sha) => ({ sha })), message: c.message, author: c.author });
    }
    if (req.method === "GET" && (m = route.match(/^\/git\/trees\/([0-9a-f]{40})$/))) {
      const t = trees.get(m[1]);
      if (!t) return fail(res, 404, "Not Found");
      if (url.searchParams.get("recursive") !== "1") return fail(res, 400, "mock only supports recursive=1");
      const dirs = new Set();
      for (const file of t.keys()) {
        const parts = file.split("/");
        for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join("/"));
      }
      const tree = [
        ...[...dirs].map((d) => ({ path: d, mode: "040000", type: "tree", sha: hash("dir", d) })),
        ...[...t.entries()].map(([file, sha]) => ({ path: file, mode: "100644", type: "blob", sha, size: blobs.get(sha).length })),
      ];
      return send(res, 200, { sha: m[1], tree, truncated: false });
    }
    if (req.method === "GET" && (m = route.match(/^\/git\/blobs\/([0-9a-f]{40})$/))) {
      const b = blobs.get(m[1]);
      if (!b) return fail(res, 404, "Not Found");
      return raw ? send(res, 200, b, "application/octet-stream") : send(res, 200, { sha: m[1], content: b.toString("base64"), encoding: "base64", size: b.length });
    }
    if (req.method === "POST" && route === "/git/blobs") {
      const body = JSON.parse((await readBody(req)).toString());
      if (typeof body.content !== "string") return fail(res, 422, "content is required");
      const buf = body.encoding === "base64" ? Buffer.from(body.content, "base64") : Buffer.from(body.content, "utf8");
      if (buf.length === 0) return fail(res, 422, "empty blob");
      return send(res, 201, { sha: putBlob(buf) });
    }
    if (req.method === "POST" && route === "/git/trees") {
      const body = JSON.parse((await readBody(req)).toString());
      const base = trees.get(body.base_tree);
      if (!base) return fail(res, 422, "base_tree not found");
      const next = new Map(base);
      for (const e of body.tree ?? []) {
        if (typeof e.path !== "string" || e.mode !== "100644" || e.type !== "blob") return fail(res, 422, `bad entry ${JSON.stringify(e)}`);
        if (typeof e.content === "string") next.set(e.path, putBlob(Buffer.from(e.content, "utf8")));
        else if (e.sha === null) {
          if (!next.has(e.path)) return fail(res, 422, `GitRPC::BadObjectState: cannot delete missing path ${e.path}`);
          next.delete(e.path);
        } else if (typeof e.sha === "string" && blobs.has(e.sha)) next.set(e.path, e.sha);
        else return fail(res, 422, `sha not found for ${e.path}`);
      }
      return send(res, 201, { sha: putTree(next) });
    }
    if (req.method === "POST" && route === "/git/commits") {
      const body = JSON.parse((await readBody(req)).toString());
      if (!trees.has(body.tree)) return fail(res, 422, "tree not found");
      if (!Array.isArray(body.parents) || !body.parents.every((s) => commits.has(s))) return fail(res, 422, "parent not found");
      if (typeof body.message !== "string" || !body.message) return fail(res, 422, "message required");
      if (raceOnce) {
        raceOnce = false;
        externalCommit("Developer pushed at the same moment");
      }
      return send(res, 201, { sha: putCommit({ tree: body.tree, parents: body.parents, message: body.message, author: body.author ?? { name: "Token owner", email: "owner@example.com", date: new Date().toISOString() } }) });
    }
    if (req.method === "PATCH" && (m = route.match(/^\/git\/refs\/heads\/(.+)$/))) {
      const body = JSON.parse((await readBody(req)).toString());
      const branch = decodeURIComponent(m[1]);
      if (!commits.has(body.sha)) return fail(res, 422, "Object does not exist");
      if (!body.force && !isAncestor(refs.get(branch), body.sha)) return fail(res, 422, "Update is not a fast forward");
      refs.set(branch, body.sha);
      return send(res, 200, { ref: `refs/heads/${branch}`, object: { sha: body.sha, type: "commit" } });
    }
    if (req.method === "GET" && route === "/commits") {
      const n = Number(url.searchParams.get("per_page") ?? 30);
      const out = [];
      for (let s = refs.get(url.searchParams.get("sha") ?? BRANCH); s && out.length < n; s = commits.get(s).parents[0]) {
        const c = commits.get(s);
        out.push({ sha: s, parents: c.parents.map((sha) => ({ sha })), commit: { message: c.message, tree: { sha: c.tree }, author: c.author } });
      }
      return send(res, 200, out);
    }
    return fail(res, 404, `mock: no route for ${req.method} ${route}`);
  } catch (error) {
    return fail(res, 500, String(error?.stack ?? error));
  }
});

server.listen(PORT, "127.0.0.1", () => console.log(`mock GitHub on ${ISSUER} with ${seed.size} files`));
