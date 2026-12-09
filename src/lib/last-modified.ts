import { execFileSync } from "node:child_process";

/**
 * When files last changed, from git history, for the sitemap's <lastmod>.
 *
 * Read once per build. If git or the history isn't available (for example a
 * build from a plain copy of the files), every page falls back to the build
 * time, which is still a valid lastmod.
 */
let fileDates: Map<string, Date> | null = null;
const buildTime = new Date();

function loadFileDates() {
  const dates = new Map<string, Date>();
  try {
    const log = execFileSync(
      "git",
      ["log", "--format=@%cI", "--name-only", "--no-renames", "--", "src", "public"],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] },
    );
    let current: Date | null = null;
    for (const line of log.split("\n")) {
      const text = line.trim();
      if (!text) continue;
      if (text.startsWith("@")) {
        current = new Date(text.slice(1));
      } else if (current && !dates.has(text)) {
        // git log lists newest commits first, so the first date seen wins.
        dates.set(text, current);
      }
    }
  } catch {
    // No git: the caller falls back to the build time.
  }
  return dates;
}

/**
 * The newest commit date of any of the given paths. A path matches a file
 * exactly, a folder ("public/images/about"), or a photo slot without its
 * extension ("public/images/products/x/y" matches y.webp, y-2.webp, ...).
 */
export function lastModified(...paths: string[]): Date {
  fileDates ??= loadFileDates();
  let newest: Date | null = null;
  for (const [file, date] of fileDates) {
    const matches = paths.some((path) => {
      if (file === path || file.startsWith(`${path}/`)) return true;
      if (!file.startsWith(path)) return false;
      return /^(-\d+)?\.[a-z0-9]+$/i.test(file.slice(path.length));
    });
    if (matches && (!newest || date > newest)) newest = date;
  }
  return newest ?? buildTime;
}
