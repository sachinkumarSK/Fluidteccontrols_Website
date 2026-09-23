import fs from "node:fs";
import path from "node:path";
import { resolveImage } from "@/lib/image-source";

export type GalleryVideo = {
  slug: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnail: string | null;
};

type ManifestEntry = { slug: string; title: string; description: string };

const VIDEO_EXTENSIONS = ["mp4", "webm", "mov"];
const MANIFEST_PATH = path.join(process.cwd(), "public", "videos", "gallery.json");

function readManifest(): ManifestEntry[] {
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is ManifestEntry =>
        typeof entry?.slug === "string" &&
        typeof entry?.title === "string" &&
        typeof entry?.description === "string",
    );
  } catch {
    return [];
  }
}

function resolveVideoFile(slug: string): string | null {
  for (const ext of VIDEO_EXTENSIONS) {
    const relative = `videos/${slug}.${ext}`;
    const absolute = path.join(process.cwd(), "public", relative);
    if (fs.existsSync(absolute)) return `/${relative}`;
  }
  return null;
}

/**
 * Reads public/videos/gallery.json for the title/description of each video,
 * then only returns entries whose actual video file has been dropped into
 * public/videos/<slug>.(mp4|webm|mov) — same "drop the file, it appears"
 * convention as the site's photos. See public/videos/README.txt.
 */
export function getGalleryVideos(): GalleryVideo[] {
  return readManifest()
    .map((entry): GalleryVideo | null => {
      const videoUrl = resolveVideoFile(entry.slug);
      if (!videoUrl) return null;
      return {
        ...entry,
        videoUrl,
        thumbnail: resolveImage(`images/gallery/${entry.slug}`),
      };
    })
    .filter((video): video is GalleryVideo => video !== null);
}
