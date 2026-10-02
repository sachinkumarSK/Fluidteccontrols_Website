import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  applyChange,
  cleanEntryText,
  findVideo,
  galleryView,
  GalleryInputError,
  isValidSlug,
  parseFileKey,
  parseManifest,
  serializeManifest,
  supersededFiles,
  uniqueSlug,
  type BucketObject,
  type GalleryEntry,
} from "../src/gallery.ts";

const objects = (...keys: string[]) =>
  new Map<string, BucketObject>(keys.map((key, i) => [key, { key, size: 1000 + i, uploaded: "2026-10-01T00:00:00.000Z", etag: `e${i}` }]));

const entry = (slug: string, title = slug): GalleryEntry => ({ slug, title, description: `${title} description` });

describe("file names", () => {
  test("accepts the website's existing video names", () => {
    assert.ok(isValidSlug("robot_gripper"));
    assert.ok(isValidSlug("100_ton_High_speed_Press"));
  });

  test("only video and photo files directly in gallery/ can be written", () => {
    assert.deepEqual(parseFileKey("gallery/press-demo.mp4"), { slug: "press-demo", ext: "mp4", kind: "video" });
    assert.deepEqual(parseFileKey("gallery/press-demo.jpg"), { slug: "press-demo", ext: "jpg", kind: "thumbnail" });
    for (const key of [
      "gallery/gallery.json",
      "gallery/../secret.mp4",
      "gallery/sub/clip.mp4",
      "other/clip.mp4",
      "gallery/clip.exe",
      "gallery/.mp4",
      "gallery-history/x.json",
      42,
    ]) {
      assert.equal(parseFileKey(key), null, String(key));
    }
  });
});

describe("matching files like the website", () => {
  test("mp4 is preferred over webm and mov", () => {
    const files = objects("gallery/a.mov", "gallery/a.mp4", "gallery/a.webm");
    assert.equal(findVideo(files, "a")?.key, "gallery/a.mp4");
  });

  test("a replacement video removes the old one under another extension", () => {
    const files = objects("gallery/a.mov", "gallery/a.mp4", "gallery/a.jpg", "gallery/a.png", "gallery/b.mov");
    assert.deepEqual(supersededFiles(files, "gallery/a.mp4"), ["gallery/a.mov"]);
    assert.deepEqual(supersededFiles(files, "gallery/a.jpg"), ["gallery/a.png"]);
    assert.deepEqual(supersededFiles(files, "gallery/not-a-key.txt"), []);
  });
});

describe("names for new videos", () => {
  test("made from the title, never reusing a listed video or a stored file", () => {
    const manifest = [entry("press-demo")];
    const files = objects("gallery/press-demo.mp4", "gallery/press-demo-2.mp4");
    assert.equal(uniqueSlug("Press Demo", manifest, files), "press-demo-3");
    assert.equal(uniqueSlug("New Lifter", manifest, files), "new-lifter");
    assert.equal(uniqueSlug("!!!", [], new Map()), "video");
  });
});

describe("text checks", () => {
  test("title is required, description is optional", () => {
    assert.deepEqual(cleanEntryText({ title: "  Big   Press ", description: " " }), { title: "Big Press", description: "" });
    assert.throws(() => cleanEntryText({ title: " " }), (e: unknown) => e instanceof GalleryInputError && "title" in e.fields);
  });
});

describe("list changes", () => {
  const list = [entry("a"), entry("b"), entry("c")];
  const files = objects("gallery/a.mp4", "gallery/b.mp4", "gallery/c.mp4", "gallery/d.mp4");

  test("a new video goes to the end; editing keeps its place", () => {
    assert.deepEqual(applyChange(list, files, { type: "save", slug: "d", title: "D", description: "" }).map((e) => e.slug), ["a", "b", "c", "d"]);
    const edited = applyChange(list, files, { type: "save", slug: "b", title: "Bee", description: "x" });
    assert.deepEqual(edited.map((e) => e.slug), ["a", "b", "c"]);
    assert.equal(edited[1].title, "Bee");
    assert.equal(list[1].title, "b", "the original list is not modified");
  });

  test("a video can't be listed before its file has uploaded", () => {
    assert.throws(() => applyChange(list, files, { type: "save", slug: "zzz", title: "Z", description: "" }), GalleryInputError);
  });

  test("moving up and down, stopping at the ends", () => {
    assert.deepEqual(applyChange(list, files, { type: "move", slug: "c", direction: "up" }).map((e) => e.slug), ["a", "c", "b"]);
    assert.deepEqual(applyChange(list, files, { type: "move", slug: "a", direction: "up" }).map((e) => e.slug), ["a", "b", "c"]);
    assert.deepEqual(applyChange(list, files, { type: "move", slug: "c", direction: "down" }).map((e) => e.slug), ["a", "b", "c"]);
  });

  test("removing from the website keeps the file, which then shows as unlisted", () => {
    const next = applyChange(list, files, { type: "unlist", slug: "b" });
    assert.deepEqual(next.map((e) => e.slug), ["a", "c"]);
    const view = galleryView(next, files);
    assert.deepEqual(view.unlisted.map((u) => u.slug), ["b", "d"]);
  });
});

describe("the editor's view", () => {
  test("pairs each listed video with its file and thumbnail", () => {
    const view = galleryView([entry("a"), entry("missing")], objects("gallery/a.mp4", "gallery/a.jpg"));
    assert.equal(view.videos[0].video?.key, "gallery/a.mp4");
    assert.equal(view.videos[0].thumbnail?.key, "gallery/a.jpg");
    assert.equal(view.videos[1].video, null);
  });
});

describe("the gallery list format", () => {
  // Same shape as the bucket's gallery/gallery.json, which isn't kept in Git.
  const text = `[
  {
    "slug": "robot_gripper",
    "title": "Robot Gripper in Action",
    "description": "A demonstration of the robot gripper in action."
  },
  {
    "slug": "50-ton-horizontal-press",
    "title": "50 TON Horizontal Press",
    "description": ""
  }
]
`;

  test("parses and round-trips in the format the website reads", () => {
    const manifest = parseManifest(text);
    assert.equal(manifest.length, 2);
    assert.equal(serializeManifest(manifest), text);
    for (const e of manifest) assert.deepEqual(Object.keys(e), ["slug", "title", "description"]);
  });
});
