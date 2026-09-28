// Minimal GitHub REST client for the product editor. Every change is made as
// one commit on the website's branch using the Git Data API, which is what
// lets several files (products.json plus photos) change together.

import type { RepoFiles, TreeEntry } from "./catalog.ts";

export type GitHubConfig = {
  token: string;
  owner: string;
  repo: string;
  branch: string;
  /** Only overridden by the local end-to-end test. */
  apiBase?: string;
};

export class GitHubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type CommitInfo = {
  sha: string;
  treeSha: string;
  parents: string[];
  message: string;
  authorName: string;
  authorEmail: string;
  date: string;
};

export class GitHub {
  private base: string;
  private repoPath: string;

  constructor(private config: GitHubConfig) {
    this.base = (config.apiBase || "https://api.github.com").replace(/\/+$/, "");
    this.repoPath = `/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}`;
  }

  private async request(
    method: string,
    path: string,
    options: { body?: BodyInit | object; accept?: string; allow?: number[] } = {},
  ): Promise<Response> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.config.token}`,
      Accept: options.accept ?? "application/vnd.github+json",
      "User-Agent": "fluidteccontrols-product-editor",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    let body: BodyInit | undefined;
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body =
        typeof options.body === "string" || options.body instanceof ReadableStream
          ? (options.body as BodyInit)
          : JSON.stringify(options.body);
    }
    const response = await fetch(`${this.base}${this.repoPath}${path}`, { method, headers, body });
    if (!response.ok && !(options.allow ?? []).includes(response.status)) {
      const text = await response.text().catch(() => "");
      throw new GitHubError(response.status, `GitHub ${method} ${path} failed with ${response.status}: ${text.slice(0, 300)}`);
    }
    return response;
  }

  private async json<T>(method: string, path: string, options?: Parameters<GitHub["request"]>[2]): Promise<T> {
    return (await (await this.request(method, path, options)).json()) as T;
  }

  get branch(): string {
    return this.config.branch;
  }

  /** Commit sha the branch points at right now. */
  async headSha(): Promise<string> {
    const ref = await this.json<{ object: { sha: string } }>(
      "GET",
      `/git/ref/heads/${encodeURIComponent(this.config.branch)}`,
    );
    return ref.object.sha;
  }

  async commit(sha: string): Promise<CommitInfo> {
    const c = await this.json<{
      sha: string;
      tree: { sha: string };
      parents: { sha: string }[];
      message: string;
      author: { name: string; email: string; date: string };
    }>("GET", `/git/commits/${sha}`);
    return {
      sha: c.sha,
      treeSha: c.tree.sha,
      parents: c.parents.map((p) => p.sha),
      message: c.message,
      authorName: c.author.name,
      authorEmail: c.author.email,
      date: c.author.date,
    };
  }

  /** Every file (path -> blob sha) in a tree, all folders included. */
  async files(treeSha: string): Promise<RepoFiles> {
    const tree = await this.json<{ tree: { path: string; type: string; sha: string }[]; truncated: boolean }>(
      "GET",
      `/git/trees/${treeSha}?recursive=1`,
    );
    if (tree.truncated) throw new Error("The repository is too large to read in one go.");
    const files: RepoFiles = new Map();
    for (const entry of tree.tree) if (entry.type === "blob") files.set(entry.path, entry.sha);
    return files;
  }

  /** Text content of one blob (used for products.json). */
  async blobText(sha: string): Promise<string> {
    const response = await this.request("GET", `/git/blobs/${sha}`, { accept: "application/vnd.github.raw+json" });
    return await response.text();
  }

  /** Raw bytes of one blob, streamed (used to show photos in the editor). */
  async blobResponse(sha: string): Promise<Response> {
    return await this.request("GET", `/git/blobs/${sha}`, { accept: "application/vnd.github.raw+json" });
  }

  /**
   * Creates a blob from a request body that is already GitHub's JSON shape,
   * {"content": "<base64>", "encoding": "base64"}, streamed through unparsed.
   */
  async createBlobFromJsonStream(body: ReadableStream): Promise<string> {
    const result = await this.json<{ sha: string }>("POST", "/git/blobs", { body });
    return result.sha;
  }

  async createTree(baseTree: string, entries: TreeEntry[]): Promise<string> {
    const result = await this.json<{ sha: string }>("POST", "/git/trees", {
      body: { base_tree: baseTree, tree: entries },
    });
    return result.sha;
  }

  async createCommit(
    message: string,
    tree: string,
    parent: string,
    author: { name: string; email: string },
  ): Promise<string> {
    const result = await this.json<{ sha: string }>("POST", "/git/commits", {
      body: { message, tree, parents: [parent], author: { ...author, date: new Date().toISOString() } },
    });
    return result.sha;
  }

  /**
   * Moves the branch to `sha` only if that is a fast-forward. Returns false
   * when someone else pushed in the meantime, so the caller can start over.
   */
  async fastForward(sha: string): Promise<boolean> {
    const response = await this.request("PATCH", `/git/refs/heads/${encodeURIComponent(this.config.branch)}`, {
      body: { sha, force: false },
      allow: [409, 422],
    });
    return response.ok;
  }

  async recentCommits(count: number): Promise<CommitInfo[]> {
    const list = await this.json<
      {
        sha: string;
        parents: { sha: string }[];
        commit: { message: string; tree: { sha: string }; author: { name: string; email: string; date: string } };
      }[]
    >("GET", `/commits?sha=${encodeURIComponent(this.config.branch)}&per_page=${count}`);
    return list.map((c) => ({
      sha: c.sha,
      treeSha: c.commit.tree.sha,
      parents: c.parents.map((p) => p.sha),
      message: c.commit.message,
      authorName: c.commit.author.name,
      authorEmail: c.commit.author.email,
      date: c.commit.author.date,
    }));
  }
}
