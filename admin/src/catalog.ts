// Pure product-catalog logic for the product editor: no network, no Worker
// APIs, so it can be unit-tested with plain Node (see test/catalog.test.ts).
//
// The website reads its products from src/content/products.json and finds
// product photos by file name (src/lib/image-source.ts in the site):
//   public/images/products/<category>/<slug>.<ext>      first photo
//   public/images/products/<category>/<slug>-2.<ext>    second photo, and so on
// The functions below follow exactly the same rules.

export type Spec = { label: string; value: string };

export type Variant = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  applications: string[];
  specs: Spec[];
};

export type Category = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  overview: string[];
  capabilities: string[];
  industries: string[];
  variants: Variant[];
};

/** Same extensions, in the same order of preference, as the site's image-source.ts. */
export const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"] as const;
export type ImageExtension = (typeof IMAGE_EXTENSIONS)[number];

/** Same limit as MAX_GALLERY_IMAGES in the site's image-source.ts. */
export const MAX_IMAGES = 12;

export const LIMITS = {
  name: 100,
  tagline: 160,
  description: 2000,
  line: 250,
  lines: 25,
  specs: 40,
};

/** path -> blob sha for every file in the repository at a given commit. */
export type RepoFiles = Map<string, string>;

export type TreeEntry = {
  path: string;
  mode: "100644";
  type: "blob";
  /** Blob to place at `path`; null deletes the file. Omitted when `content` is used. */
  sha?: string | null;
  content?: string;
};

export type ProductRef = { category: string; index: number; slug: string };

export type ProductInput = {
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  applications: string[];
  specs: Spec[];
};

/** One photo in the order it should appear: an existing file, or a newly uploaded blob. */
export type ImageInput = { path: string } | { blobSha: string; ext: string };

export type SaveRequest = {
  /** The product being edited, or null when adding a new one. */
  original: ProductRef | null;
  category: string;
  product: ProductInput;
  /** The full photo list in order, or null to leave the photos untouched. */
  images: ImageInput[] | null;
};

export type Plan = {
  catalog: Category[];
  entries: TreeEntry[];
  message: string;
  category: string;
  slug: string;
};

/** Problems with what the person typed. Keys are form field names. */
export class ValidationError extends Error {
  fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super(Object.values(fields)[0] ?? "Please check the form.");
    this.fields = fields;
  }
}

/** The data changed underneath the person (someone else saved first). */
export class StaleError extends Error {}

// ---------------------------------------------------------------------------
// Web addresses (slugs)

export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const NUMBER_SUFFIX = /^(.*)-(\d+)$/;

/**
 * A product called "x" shows photos x.jpg, x-2.jpg, x-3.jpg... so another
 * product in the same category called "x-2" would steal its second photo.
 * Returns the conflicting slug, or null when `slug` is safe to use.
 */
export function slugConflict(category: Category, slug: string, ignoreIndex = -1): string | null {
  for (const [i, v] of category.variants.entries()) {
    if (i === ignoreIndex) continue;
    if (v.slug === slug) return v.slug;
    const mine = NUMBER_SUFFIX.exec(slug);
    if (mine && Number(mine[2]) >= 2 && v.slug === mine[1]) return v.slug;
    const theirs = NUMBER_SUFFIX.exec(v.slug);
    if (theirs && Number(theirs[2]) >= 2 && theirs[1] === slug) return v.slug;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Photos

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extensionOf(path: string): string {
  const dot = path.lastIndexOf(".");
  return dot === -1 ? "" : path.slice(dot + 1);
}

function folderOf(imagesDir: string, categorySlug: string): string {
  return `${imagesDir}/${categorySlug}`;
}

/** The photos the website shows for a product, in order, exactly like resolveImageGallery. */
export function visibleImages(
  files: RepoFiles,
  imagesDir: string,
  categorySlug: string,
  slug: string,
): { path: string; sha: string }[] {
  const folder = folderOf(imagesDir, categorySlug);
  const find = (base: string) => {
    for (const ext of IMAGE_EXTENSIONS) {
      const path = `${folder}/${base}.${ext}`;
      const sha = files.get(path);
      if (sha) return { path, sha };
    }
    return null;
  };
  const first = find(slug);
  if (!first) return [];
  const images = [first];
  for (let i = 2; i <= MAX_IMAGES; i++) {
    const next = find(`${slug}-${i}`);
    if (!next) break;
    images.push(next);
  }
  return images;
}

/**
 * Every file that belongs to a product's photo set, including leftovers the
 * site would not show (a gap in the numbering, a second extension). Files
 * whose name is exactly another product's web address are never included.
 */
export function ownedImageFiles(
  files: RepoFiles,
  imagesDir: string,
  category: Category,
  slug: string,
  ignoreIndex = -1,
): string[] {
  const folder = folderOf(imagesDir, category.slug) + "/";
  // Another product's web address marks its own photo files, except when two
  // products share this exact web address: then they share the photos too.
  const others = new Set(
    category.variants.filter((v, i) => i !== ignoreIndex && v.slug !== slug).map((v) => v.slug),
  );
  const pattern = new RegExp(`^${escapeRegExp(slug)}(?:-(\\d+))?\\.(${IMAGE_EXTENSIONS.join("|")})$`);
  const owned: string[] = [];
  for (const path of files.keys()) {
    if (!path.startsWith(folder)) continue;
    const name = path.slice(folder.length);
    const match = pattern.exec(name);
    if (!match) continue;
    if (match[1] !== undefined && Number(match[1]) < 2) continue;
    if (others.has(name.slice(0, name.lastIndexOf(".")))) continue;
    owned.push(path);
  }
  return owned.sort();
}

// ---------------------------------------------------------------------------
// Input cleaning and validation

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

function cleanLines(value: unknown): string[] {
  return Array.isArray(value) ? value.map(cleanText).filter((line) => line.length > 0) : [];
}

export function cleanProductInput(raw: unknown): ProductInput {
  const input = (raw ?? {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const name = cleanText(input.name).replace(/\s+/g, " ");
  const tagline = cleanText(input.tagline).replace(/\s+/g, " ");
  const description = cleanText(input.description);
  const highlights = cleanLines(input.highlights);
  const applications = cleanLines(input.applications);

  if (!name) errors.name = "Please enter the product name.";
  else if (name.length > LIMITS.name) errors.name = `The product name is too long (${LIMITS.name} characters at most).`;

  if (!tagline) errors.tagline = "Please enter a short tagline.";
  else if (tagline.length > LIMITS.tagline) errors.tagline = `The tagline is too long (${LIMITS.tagline} characters at most).`;

  if (!description) errors.description = "Please enter a description.";
  else if (description.length > LIMITS.description) errors.description = `The description is too long (${LIMITS.description} characters at most).`;

  for (const [key, lines, label] of [
    ["highlights", highlights, "key feature"],
    ["applications", applications, "application"],
  ] as const) {
    if (lines.length === 0) errors[key] = `Please add at least one ${label}.`;
    else if (lines.length > LIMITS.lines) errors[key] = `Please keep it to ${LIMITS.lines} lines or fewer.`;
    else if (lines.some((line) => line.length > LIMITS.line)) errors[key] = `One line is too long (${LIMITS.line} characters at most).`;
  }

  const specs: Spec[] = [];
  let halfFilled = false;
  if (Array.isArray(input.specs)) {
    for (const row of input.specs as unknown[]) {
      const r = (row ?? {}) as Record<string, unknown>;
      const label = cleanText(r.label).replace(/\s+/g, " ");
      const value = cleanText(r.value).replace(/\s+/g, " ");
      if (!label && !value) continue;
      if (!label || !value) halfFilled = true;
      specs.push({ label, value });
    }
  }
  if (halfFilled) errors.specs = "Each specification needs both a name and a value. Fill in the empty box or remove the row.";
  else if (specs.length === 0) errors.specs = "Please add at least one specification.";
  else if (specs.length > LIMITS.specs) errors.specs = `Please keep it to ${LIMITS.specs} specifications or fewer.`;
  else if (specs.some((s) => s.label.length > LIMITS.line || s.value.length > LIMITS.line)) errors.specs = `One specification is too long (${LIMITS.line} characters at most).`;

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);
  return { name, tagline, description, highlights, applications, specs };
}

// ---------------------------------------------------------------------------
// Finding things

export function getCategoryOrThrow(catalog: Category[], slug: string): Category {
  const category = catalog.find((c) => c.slug === slug);
  if (!category) throw new ValidationError({ category: "Please choose a category from the list." });
  return category;
}

/**
 * Locates the product the person opened. Uses its position first, then its
 * web address, so a product with a duplicated web address is still found
 * exactly. Throws StaleError when it can't be matched with certainty.
 */
/** True when another product in the category uses the same web address. */
function hasTwin(category: Category, index: number): boolean {
  const slug = category.variants[index].slug;
  return category.variants.some((v, i) => i !== index && v.slug === slug);
}

export function findVariantIndex(catalog: Category[], ref: ProductRef): number {
  const category = catalog.find((c) => c.slug === ref.category);
  if (!category) throw new StaleError("This product's category no longer exists.");
  if (category.variants[ref.index]?.slug === ref.slug) return ref.index;
  const matches = category.variants.flatMap((v, i) => (v.slug === ref.slug ? [i] : []));
  if (matches.length === 1) return matches[0];
  throw new StaleError("This product was changed or removed by someone else.");
}

// ---------------------------------------------------------------------------
// Planning a change (the new catalog plus the files to add, move or delete)

export function serializeCatalog(catalog: Category[]): string {
  return JSON.stringify(catalog, null, 2) + "\n";
}

function cloneCatalog(catalog: Category[]): Category[] {
  return JSON.parse(JSON.stringify(catalog)) as Category[];
}

function isValidImageInput(image: unknown): image is ImageInput {
  if (!image || typeof image !== "object") return false;
  const i = image as Record<string, unknown>;
  if (typeof i.path === "string") return true;
  return (
    typeof i.blobSha === "string" &&
    /^[0-9a-f]{40}$/.test(i.blobSha) &&
    typeof i.ext === "string" &&
    (IMAGE_EXTENSIONS as readonly string[]).includes(i.ext)
  );
}

/**
 * Works out the change for adding a new product or saving an edited one.
 * Returns null when nothing actually changed.
 */
export function planSave(
  catalog: Category[],
  files: RepoFiles,
  request: SaveRequest,
  imagesDir: string,
  productsPath: string,
): Plan | null {
  const product = cleanProductInput(request.product);
  const next = cloneCatalog(catalog);
  const target = getCategoryOrThrow(next, request.category);

  if (request.images !== null) {
    if (!Array.isArray(request.images) || !request.images.every(isValidImageInput)) {
      throw new ValidationError({ images: "One of the photos couldn't be read. Please remove it and add it again." });
    }
    if (request.images.length > MAX_IMAGES) {
      throw new ValidationError({ images: `A product can have at most ${MAX_IMAGES} photos.` });
    }
  }

  let slug: string;
  let sourceCategory: Category;
  let sourceIndex = -1;
  let oldName: string | null = null;
  let sharesPhotos = false;

  if (request.original) {
    sourceIndex = findVariantIndex(next, request.original);
    sourceCategory = getCategoryOrThrow(next, request.original.category);
    slug = sourceCategory.variants[sourceIndex].slug;
    oldName = sourceCategory.variants[sourceIndex].name;
    sharesPhotos = hasTwin(sourceCategory, sourceIndex);
    const moving = sourceCategory.slug !== target.slug;
    if (moving) {
      const conflict = slugConflict(target, slug);
      if (conflict) {
        throw new ValidationError({
          category: `"${target.name}" already has a product with the web address "${conflict}", so this product can't be moved there.`,
        });
      }
    }
  } else {
    slug = slugify(product.name);
    if (!slug) {
      throw new ValidationError({ name: "Please include some English letters or numbers in the name, so the product gets a web address." });
    }
    const conflict = slugConflict(target, slug);
    if (conflict) {
      throw new ValidationError({
        name: `"${target.name}" already has a product with a very similar web address ("${conflict}"). Please change the name slightly.`,
      });
    }
    sourceCategory = target;
  }

  const variant: Variant = {
    slug,
    name: product.name,
    tagline: product.tagline,
    description: product.description,
    highlights: product.highlights,
    applications: product.applications,
    specs: product.specs,
  };

  const moving = request.original !== null && sourceCategory.slug !== target.slug;

  // Photo files that currently belong to this product, before anything moves.
  const ownedBefore = request.original
    ? ownedImageFiles(files, imagesDir, sourceCategory, slug, sourceIndex)
    : [];

  // Update the product list.
  if (!request.original) {
    target.variants.push(variant);
  } else if (!moving) {
    target.variants[sourceIndex] = variant;
  } else {
    sourceCategory.variants.splice(sourceIndex, 1);
    target.variants.push(variant);
  }

  // Work out the photo files.
  const finals = new Map<string, string>();
  const targetFolder = `${imagesDir}/${target.slug}`;
  if (request.images === null) {
    if (moving) {
      for (const path of ownedBefore) {
        const sha = files.get(path)!;
        finals.set(`${targetFolder}/${path.slice(path.lastIndexOf("/") + 1)}`, sha);
      }
    }
  } else {
    const allowed = new Set(ownedBefore);
    request.images.forEach((image, i) => {
      let sha: string;
      let ext: string;
      if ("path" in image) {
        if (!allowed.has(image.path)) {
          throw new StaleError("The photos of this product were changed by someone else.");
        }
        sha = files.get(image.path)!;
        ext = extensionOf(image.path);
      } else {
        sha = image.blobSha;
        ext = image.ext;
      }
      finals.set(`${targetFolder}/${slug}${i === 0 ? "" : `-${i + 1}`}.${ext}`, sha);
    });
  }

  const entries: TreeEntry[] = [];
  const photosTouched = request.images !== null || moving;
  if (photosTouched) {
    const targetIndex = target.variants.length - 1;
    const stale = new Set([
      // A product moving away from a twin with the same web address leaves the shared photos behind.
      ...(moving && sharesPhotos ? [] : ownedBefore),
      // Leftover files in the destination folder that would otherwise show up as this product's photos.
      ...ownedImageFiles(files, imagesDir, target, slug, moving || !request.original ? targetIndex : sourceIndex),
    ]);
    for (const [path, sha] of finals) {
      if (files.get(path) !== sha) entries.push({ path, mode: "100644", type: "blob", sha });
      stale.delete(path);
    }
    for (const path of stale) entries.push({ path, mode: "100644", type: "blob", sha: null });
  }

  const before = serializeCatalog(catalog);
  const after = serializeCatalog(next);
  if (before !== after) entries.unshift({ path: productsPath, mode: "100644", type: "blob", content: after });
  if (entries.length === 0) return null;

  let message: string;
  if (!request.original) {
    message = `Admin: add product "${variant.name}" to ${target.name}`;
  } else if (moving) {
    message = `Admin: move product "${variant.name}" from ${sourceCategory.name} to ${target.name}`;
  } else if (oldName !== variant.name) {
    message = `Admin: update product "${variant.name}" (was "${oldName}") in ${target.name}`;
  } else {
    message = `Admin: update product "${variant.name}" in ${target.name}`;
  }

  return { catalog: next, entries, message, category: target.slug, slug };
}

/** Works out the change for deleting a product and its photos. */
export function planDelete(
  catalog: Category[],
  files: RepoFiles,
  ref: ProductRef,
  imagesDir: string,
  productsPath: string,
): Plan {
  const next = cloneCatalog(catalog);
  const index = findVariantIndex(next, ref);
  const category = getCategoryOrThrow(next, ref.category);
  if (category.variants.length <= 1) {
    throw new ValidationError({
      delete: `This is the only product in "${category.name}". Add another product to this category before deleting this one.`,
    });
  }
  const variant = category.variants[index];
  // Photos shared with a twin that has the same web address stay for the twin.
  const owned = hasTwin(category, index) ? [] : ownedImageFiles(files, imagesDir, category, variant.slug, index);
  category.variants.splice(index, 1);
  const entries: TreeEntry[] = [
    { path: productsPath, mode: "100644", type: "blob", content: serializeCatalog(next) },
    ...owned.map((path): TreeEntry => ({ path, mode: "100644", type: "blob", sha: null })),
  ];
  return {
    catalog: next,
    entries,
    message: `Admin: delete product "${variant.name}" from ${category.name}`,
    category: category.slug,
    slug: variant.slug,
  };
}

/** Tree entries that turn the files of `head` back into the files of `parent`. */
export function planRevert(parent: RepoFiles, head: RepoFiles): TreeEntry[] {
  const entries: TreeEntry[] = [];
  for (const [path, sha] of head) {
    const before = parent.get(path);
    if (before === undefined) entries.push({ path, mode: "100644", type: "blob", sha: null });
    else if (before !== sha) entries.push({ path, mode: "100644", type: "blob", sha: before });
  }
  for (const [path, sha] of parent) {
    if (!head.has(path)) entries.push({ path, mode: "100644", type: "blob", sha });
  }
  return entries;
}

// ---------------------------------------------------------------------------
// What the editor's product list shows

export type CatalogView = {
  categories: {
    slug: string;
    name: string;
    variants: (Variant & {
      index: number;
      images: { path: string; sha: string }[];
      duplicateSlug: boolean;
    })[];
  }[];
};

export function catalogView(catalog: Category[], files: RepoFiles, imagesDir: string): CatalogView {
  return {
    categories: catalog.map((category) => {
      const counts = new Map<string, number>();
      for (const v of category.variants) counts.set(v.slug, (counts.get(v.slug) ?? 0) + 1);
      return {
        slug: category.slug,
        name: category.name,
        variants: category.variants.map((variant, index) => ({
          ...variant,
          index,
          images: visibleImages(files, imagesDir, category.slug, variant.slug),
          duplicateSlug: (counts.get(variant.slug) ?? 0) > 1,
        })),
      };
    }),
  };
}
