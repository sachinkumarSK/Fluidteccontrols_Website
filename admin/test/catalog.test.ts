import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, test } from "node:test";

import {
  catalogView,
  cleanProductInput,
  findVariantIndex,
  ownedImageFiles,
  planDelete,
  planRevert,
  planSave,
  slugConflict,
  slugify,
  StaleError,
  ValidationError,
  visibleImages,
  type Category,
  type RepoFiles,
  type SaveRequest,
  type Variant,
} from "../src/catalog.ts";

const DIR = "public/images/products";
const PRODUCTS = "src/content/products.json";
const sha = (n: number | string) => String(n).padStart(40, "0").slice(-40).replace(/[^0-9a-f]/g, "a");

function variant(slug: string, name = slug): Variant {
  return {
    slug,
    name,
    tagline: `${name} tagline`,
    description: `${name} description`,
    highlights: ["Feature one"],
    applications: ["Use one"],
    specs: [{ label: "Pressure", value: "350 bar" }],
  };
}

function category(slug: string, variants: Variant[]): Category {
  return {
    slug,
    name: slug.toUpperCase(),
    shortName: slug,
    tagline: "t",
    description: "d",
    overview: ["o"],
    capabilities: ["c"],
    industries: ["i"],
    variants,
  };
}

function files(paths: string[]): RepoFiles {
  return new Map(paths.map((p, i) => [p, sha(i + 1)]));
}

const input = (name: string) => ({
  name,
  tagline: "A tagline",
  description: "A description",
  highlights: ["Fast", "  ", "Strong "],
  applications: ["Presses"],
  specs: [{ label: "Bore", value: "63 mm" }, { label: "", value: "" }],
});

describe("slugify", () => {
  test("makes web addresses like the existing ones", () => {
    assert.equal(slugify("Hydraulic Die Clamp"), "hydraulic-die-clamp");
    assert.equal(slugify("  H-Frame Press (100T) "), "h-frame-press-100t");
    assert.equal(slugify("Nut & Bolt"), "nut-and-bolt");
    assert.equal(slugify("Réservoir Tank"), "reservoir-tank");
    assert.equal(slugify("!!!"), "");
  });
});

describe("slugConflict", () => {
  const cat = category("qdc", [variant("die-clamp"), variant("press-3"), variant("fly-cutter-spm-1")]);
  test("exact match", () => assert.equal(slugConflict(cat, "die-clamp"), "die-clamp"));
  test("would look like another product's 2nd photo", () => assert.equal(slugConflict(cat, "die-clamp-2"), "die-clamp"));
  test("another product would look like my photo", () => assert.equal(slugConflict(cat, "press"), "press-3"));
  test("-1 is never a photo number", () => assert.equal(slugConflict(cat, "fly-cutter-spm"), null));
  test("unrelated names are fine", () => assert.equal(slugConflict(cat, "die-clamp-for-presses"), null));
});

describe("photos", () => {
  const cat = category("qdc", [variant("die-clamp"), variant("die-clamp-2x"), variant("lifter")]);
  const repo = files([
    `${DIR}/qdc/die-clamp.png`,
    `${DIR}/qdc/die-clamp.jpg`,
    `${DIR}/qdc/die-clamp-2.webp`,
    `${DIR}/qdc/die-clamp-3.png`,
    `${DIR}/qdc/die-clamp-5.png`,
    `${DIR}/qdc/die-clamp-1.png`,
    `${DIR}/qdc/die-clamp-2x.png`,
    `${DIR}/qdc/lifter-2.png`,
    `${DIR}/other/die-clamp.png`,
  ]);

  test("visibleImages follows the website: .jpg wins, numbering stops at the first gap", () => {
    assert.deepEqual(
      visibleImages(repo, DIR, "qdc", "die-clamp").map((i) => i.path),
      [`${DIR}/qdc/die-clamp.jpg`, `${DIR}/qdc/die-clamp-2.webp`, `${DIR}/qdc/die-clamp-3.png`],
    );
  });

  test("no first photo means no photos, like the website", () => {
    assert.deepEqual(visibleImages(repo, DIR, "qdc", "lifter"), []);
  });

  test("ownedImageFiles includes leftovers but never another product's files or -1", () => {
    assert.deepEqual(ownedImageFiles(repo, DIR, cat, "die-clamp", 0), [
      `${DIR}/qdc/die-clamp-2.webp`,
      `${DIR}/qdc/die-clamp-3.png`,
      `${DIR}/qdc/die-clamp-5.png`,
      `${DIR}/qdc/die-clamp.jpg`,
      `${DIR}/qdc/die-clamp.png`,
    ]);
  });

  test("a product whose web address is x-2 keeps its own file", () => {
    const withTwoProducts = category("qdc", [variant("die-clamp"), variant("die-clamp-2")]);
    assert.ok(!ownedImageFiles(repo, DIR, withTwoProducts, "die-clamp", 0).includes(`${DIR}/qdc/die-clamp-2.webp`));
  });
});

describe("cleanProductInput", () => {
  test("trims text and drops empty lines and rows", () => {
    const clean = cleanProductInput(input("  Die   Clamp "));
    assert.equal(clean.name, "Die Clamp");
    assert.deepEqual(clean.highlights, ["Fast", "Strong"]);
    assert.deepEqual(clean.specs, [{ label: "Bore", value: "63 mm" }]);
  });

  test("reports every missing field", () => {
    const error = assert.throws(() => cleanProductInput({}), ValidationError) as unknown;
    void error;
    try {
      cleanProductInput({});
    } catch (e) {
      assert.deepEqual(Object.keys((e as ValidationError).fields).sort(), [
        "applications",
        "description",
        "highlights",
        "name",
        "specs",
        "tagline",
      ]);
    }
  });

  test("a specification with only a name is flagged", () => {
    assert.throws(
      () => cleanProductInput({ ...input("X"), specs: [{ label: "Bore", value: "" }] }),
      (e: unknown) => e instanceof ValidationError && "specs" in e.fields,
    );
  });
});

describe("planSave", () => {
  const catalog = [
    category("qdc", [variant("die-clamp", "Die Clamp"), variant("lifter", "Lifter")]),
    category("presses", [variant("h-frame", "H Frame")]),
  ];
  const repo = files([
    PRODUCTS,
    `${DIR}/qdc/die-clamp.png`,
    `${DIR}/qdc/die-clamp-2.png`,
    `${DIR}/qdc/die-clamp-3.jpg`,
    `${DIR}/qdc/lifter.png`,
  ]);
  const shaOf = (p: string) => repo.get(p)!;

  test("adds a new product with two new photos", () => {
    const request: SaveRequest = {
      original: null,
      category: "presses",
      product: input("C Frame Press"),
      images: [
        { blobSha: sha("b1"), ext: "webp" },
        { blobSha: sha("b2"), ext: "jpg" },
      ],
    };
    const plan = planSave(catalog, repo, request, DIR, PRODUCTS)!;
    assert.equal(plan.slug, "c-frame-press");
    assert.equal(plan.catalog[1].variants.at(-1)!.name, "C Frame Press");
    assert.equal(plan.message, 'Admin: add product "C Frame Press" to PRESSES');
    assert.equal(plan.entries[0].path, PRODUCTS);
    assert.deepEqual(plan.entries.slice(1), [
      { path: `${DIR}/presses/c-frame-press.webp`, mode: "100644", type: "blob", sha: sha("b1") },
      { path: `${DIR}/presses/c-frame-press-2.jpg`, mode: "100644", type: "blob", sha: sha("b2") },
    ]);
    assert.equal(catalog[1].variants.length, 1, "the input catalog is not modified");
  });

  test("editing only text changes only products.json", () => {
    const plan = planSave(
      catalog,
      repo,
      { original: { category: "qdc", index: 0, slug: "die-clamp" }, category: "qdc", product: { ...input("Die Clamp"), tagline: "New" }, images: null },
      DIR,
      PRODUCTS,
    )!;
    assert.deepEqual(plan.entries.map((e) => e.path), [PRODUCTS]);
    assert.equal(plan.catalog[0].variants[0].tagline, "New");
    assert.equal(plan.catalog[0].variants[0].slug, "die-clamp", "the web address never changes on edit");
  });

  test("renaming keeps the web address and says what it was", () => {
    const plan = planSave(
      catalog,
      repo,
      { original: { category: "qdc", index: 0, slug: "die-clamp" }, category: "qdc", product: input("Heavy Die Clamp"), images: null },
      DIR,
      PRODUCTS,
    )!;
    assert.equal(plan.slug, "die-clamp");
    assert.match(plan.message, /"Heavy Die Clamp" \(was "Die Clamp"\)/);
  });

  test("reordering photos renames files and keeps their extensions", () => {
    const plan = planSave(
      catalog,
      repo,
      {
        original: { category: "qdc", index: 0, slug: "die-clamp" },
        category: "qdc",
        product: catalog[0].variants[0],
        images: [{ path: `${DIR}/qdc/die-clamp-3.jpg` }, { path: `${DIR}/qdc/die-clamp.png` }, { path: `${DIR}/qdc/die-clamp-2.png` }],
      },
      DIR,
      PRODUCTS,
    )!;
    const byPath = new Map(plan.entries.map((e) => [e.path, e.sha]));
    assert.equal(byPath.get(`${DIR}/qdc/die-clamp.jpg`), shaOf(`${DIR}/qdc/die-clamp-3.jpg`));
    assert.equal(byPath.get(`${DIR}/qdc/die-clamp-2.png`), shaOf(`${DIR}/qdc/die-clamp.png`));
    assert.equal(byPath.get(`${DIR}/qdc/die-clamp-3.png`), shaOf(`${DIR}/qdc/die-clamp-2.png`));
    assert.equal(byPath.get(`${DIR}/qdc/die-clamp.png`), null, "old first photo removed");
    assert.equal(byPath.get(`${DIR}/qdc/die-clamp-3.jpg`), null, "old third photo removed");
    assert.ok(!byPath.has(PRODUCTS), "text didn't change, so products.json isn't rewritten");
  });

  test("removing the last photo deletes just that file", () => {
    const plan = planSave(
      catalog,
      repo,
      {
        original: { category: "qdc", index: 0, slug: "die-clamp" },
        category: "qdc",
        product: catalog[0].variants[0],
        images: [{ path: `${DIR}/qdc/die-clamp.png` }, { path: `${DIR}/qdc/die-clamp-2.png` }],
      },
      DIR,
      PRODUCTS,
    )!;
    assert.deepEqual(plan.entries, [{ path: `${DIR}/qdc/die-clamp-3.jpg`, mode: "100644", type: "blob", sha: null }]);
  });

  test("moving to another category moves the product and its photos", () => {
    const plan = planSave(
      catalog,
      repo,
      { original: { category: "qdc", index: 1, slug: "lifter" }, category: "presses", product: input("Lifter"), images: null },
      DIR,
      PRODUCTS,
    )!;
    assert.deepEqual(plan.catalog[0].variants.map((v) => v.slug), ["die-clamp"]);
    assert.deepEqual(plan.catalog[1].variants.map((v) => v.slug), ["h-frame", "lifter"]);
    const byPath = new Map(plan.entries.map((e) => [e.path, e.sha]));
    assert.equal(byPath.get(`${DIR}/presses/lifter.png`), shaOf(`${DIR}/qdc/lifter.png`));
    assert.equal(byPath.get(`${DIR}/qdc/lifter.png`), null);
  });

  test("saving without changes does nothing", () => {
    const original = catalog[0].variants[0];
    assert.equal(
      planSave(catalog, repo, { original: { category: "qdc", index: 0, slug: "die-clamp" }, category: "qdc", product: original, images: null }, DIR, PRODUCTS),
      null,
    );
  });

  test("a photo list that is out of date is refused", () => {
    assert.throws(
      () =>
        planSave(
          catalog,
          repo,
          { original: { category: "qdc", index: 0, slug: "die-clamp" }, category: "qdc", product: input("Die Clamp"), images: [{ path: `${DIR}/qdc/gone.png` }] },
          DIR,
          PRODUCTS,
        ),
      StaleError,
    );
  });

  test("a new product can't take an existing web address", () => {
    assert.throws(
      () => planSave(catalog, repo, { original: null, category: "qdc", product: input("Die Clamp 2"), images: [] }, DIR, PRODUCTS),
      (e: unknown) => e instanceof ValidationError && "name" in e.fields,
    );
  });

  test("more than 12 photos is refused", () => {
    const images = Array.from({ length: 13 }, (_, i) => ({ blobSha: sha(`c${i}`), ext: "webp" }));
    assert.throws(() => planSave(catalog, repo, { original: null, category: "qdc", product: input("Big"), images }, DIR, PRODUCTS), ValidationError);
  });
});

describe("planDelete", () => {
  const repo = files([PRODUCTS, `${DIR}/qdc/die-clamp.png`, `${DIR}/qdc/die-clamp-2.png`, `${DIR}/qdc/lifter.png`]);

  test("removes the product and its photos", () => {
    const catalog = [category("qdc", [variant("die-clamp"), variant("lifter")])];
    const plan = planDelete(catalog, repo, { category: "qdc", index: 0, slug: "die-clamp" }, DIR, PRODUCTS);
    assert.deepEqual(plan.catalog[0].variants.map((v) => v.slug), ["lifter"]);
    assert.deepEqual(plan.entries.slice(1).map((e) => [e.path, e.sha]), [
      [`${DIR}/qdc/die-clamp-2.png`, null],
      [`${DIR}/qdc/die-clamp.png`, null],
    ]);
  });

  test("won't empty a category", () => {
    const catalog = [category("qdc", [variant("die-clamp")])];
    assert.throws(() => planDelete(catalog, repo, { category: "qdc", index: 0, slug: "die-clamp" }, DIR, PRODUCTS), ValidationError);
  });

  test("keeps photos shared with a product that has the same web address", () => {
    const catalog = [category("qdc", [variant("die-clamp"), variant("die-clamp"), variant("lifter")])];
    const plan = planDelete(catalog, repo, { category: "qdc", index: 1, slug: "die-clamp" }, DIR, PRODUCTS);
    assert.deepEqual(plan.entries.map((e) => e.path), [PRODUCTS]);
    assert.equal(plan.catalog[0].variants.length, 2);
  });
});

describe("findVariantIndex", () => {
  const catalog = [category("qdc", [variant("a"), variant("b"), variant("b")])];
  test("uses the position when it still matches", () => assert.equal(findVariantIndex(catalog, { category: "qdc", index: 2, slug: "b" }), 2));
  test("falls back to a unique web address", () => assert.equal(findVariantIndex(catalog, { category: "qdc", index: 5, slug: "a" }), 0));
  test("refuses to guess between duplicates", () =>
    assert.throws(() => findVariantIndex(catalog, { category: "qdc", index: 0, slug: "b" }), StaleError));
});

describe("planRevert", () => {
  test("restores changed, removed and added files", () => {
    const parent = new Map([["a", sha(1)], ["b", sha(2)], ["c", sha(3)]]);
    const head = new Map([["a", sha(1)], ["b", sha(9)], ["d", sha(4)]]);
    assert.deepEqual(
      planRevert(parent, head).map((e) => [e.path, e.sha]).sort(),
      [["b", sha(2)], ["c", sha(3)], ["d", null]],
    );
  });
});

describe("real website data", () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
  const catalog = JSON.parse(fs.readFileSync(path.join(root, PRODUCTS), "utf8")) as Category[];
  const walk = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
  const repo: RepoFiles = new Map(
    walk(path.join(root, DIR)).map((file) => [path.relative(root, file).split(path.sep).join("/"), sha(1)]),
  );

  test("the editor shows exactly the photos the website shows, for every product", async () => {
    const previous = process.cwd();
    process.chdir(root);
    try {
      const site = (await import(pathToFileURL(path.join(root, "src/lib/image-source.ts")).href)) as {
        resolveImageGallery: (base: string) => string[];
      };
      const view = catalogView(catalog, repo, DIR);
      let checked = 0;
      for (const cat of view.categories) {
        for (const v of cat.variants) {
          const fromSite = site.resolveImageGallery(`images/products/${cat.slug}/${v.slug}`);
          const fromEditor = v.images.map((i) => "/" + i.path.replace(/^public\//, ""));
          assert.deepEqual(fromEditor, fromSite, `${cat.slug}/${v.slug}`);
          checked++;
        }
      }
      assert.ok(checked >= 30, `checked ${checked} products`);
    } finally {
      process.chdir(previous);
    }
  });

  test("the existing data passes the editor's own checks", () => {
    for (const cat of catalog) for (const v of cat.variants) cleanProductInput(v);
  });
});
