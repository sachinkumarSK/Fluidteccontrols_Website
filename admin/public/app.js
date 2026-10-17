// Product editor page. Talks only to this Worker's /api/* routes, which do
// the GitHub work. Plain JavaScript on purpose: no build step to maintain.

import { createGallery } from "./gallery.js";

const MAX_IMAGES = 12; // same as the website (src/lib/image-source.ts)
const MAX_PHOTO_SIDE = 2000; // photos are shrunk to this many pixels on the long side

const state = {
  session: null,
  catalog: null,
  form: null,
  dirty: false,
  lastResult: null,
  search: "",
};

const app = document.getElementById("app");
const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlay-text");

// ---------------------------------------------------------------------------
// Small helpers

function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") el.className = value;
    else if (key === "text") el.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2), value);
    else if (key === "value") el.value = value;
    else if (value === true) el.setAttribute(key, "");
    else el.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

/** Like element.replaceChildren, but skips null/false instead of printing "null". */
function fill(el, ...children) {
  el.replaceChildren(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
}

function slugify(name) {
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

function siteUrl() {
  return (state.session?.siteUrl ?? "https://fluidteccontrols.com").replace(/\/+$/, "");
}

function productAddress(category, slug) {
  return `${siteUrl().replace(/^https?:\/\//, "")}/products/${category}/${slug || "…"}`;
}

function photoSrc(image) {
  return `/api/image?sha=${image.sha}&ext=${image.path.slice(image.path.lastIndexOf(".") + 1)}`;
}

/** Small, fast thumbnail from the live website; falls back to the full photo. */
function thumbnail(image, alt) {
  if (!image) return h("span", { class: "thumb empty" }, "No photo");
  const publicPath = "/" + image.path.replace(/^public\//, "");
  const img = h("img", {
    class: "thumb",
    alt,
    loading: "lazy",
    src: `${siteUrl()}/_next/image?url=${encodeURIComponent(publicPath)}&w=256&q=75`,
  });
  img.addEventListener("error", () => (img.src = photoSrc(image)), { once: true });
  return img;
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return iso;
  }
}

class ApiError extends Error {
  constructor(message, data = {}) {
    super(message);
    this.fields = data.fields ?? {};
    this.stale = Boolean(data.stale);
  }
}

async function api(path, { method = "GET", body, rawBody } = {}) {
  const headers = { "X-Requested-With": "product-editor" };
  if (body !== undefined || rawBody !== undefined) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: rawBody ?? (body !== undefined ? JSON.stringify(body) : undefined),
      credentials: "same-origin",
    });
  } catch {
    throw new ApiError("Couldn't reach the editor. Check your internet connection, then reload the page (you may need to sign in again).");
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    // Not JSON: usually the sign-in page after the session ran out.
  }
  if (!response.ok || !data) {
    throw new ApiError(data?.error ?? "Your sign-in may have expired. Please reload the page.", data ?? {});
  }
  return data;
}

function showOverlay(text) {
  overlayText.textContent = text;
  overlay.hidden = false;
}

function hideOverlay() {
  overlay.hidden = true;
}

function setActiveNav() {
  const hash = location.hash || "#/";
  const section = hash.startsWith("#/history") ? "#/history" : hash.startsWith("#/gallery") ? "#/gallery" : "#/";
  for (const a of document.querySelectorAll(".topnav a")) {
    a.classList.toggle("active", a.getAttribute("href") === section);
  }
}

function errorBox(message, retry) {
  return h(
    "div",
    { class: "notice error", role: "alert" },
    h("p", { class: "m0" }, message),
    retry ? h("p", { class: "mt10" }, h("button", { class: "button secondary small", onclick: retry }, "Try again")) : null,
  );
}

async function loadCatalog(force = false) {
  if (!state.catalog || force) state.catalog = await api("/api/catalog");
  return state.catalog;
}

const gallery = createGallery({ h, fill, app, api, errorBox, showOverlay, hideOverlay, state });

// ---------------------------------------------------------------------------
// Routing (#/, #/new/<category>, #/edit/<category>/<index>/<slug>, #/history, #/done,
// #/gallery, #/gallery/new, #/gallery/edit/<slug>, #/gallery/restore/<slug>)

let currentHash = location.hash || "#/";

window.addEventListener("hashchange", () => {
  if (state.dirty && !confirm("You have changes that are not published yet. Leave this page and lose them?")) {
    history.replaceState(null, "", currentHash);
    return;
  }
  state.dirty = false;
  currentHash = location.hash || "#/";
  render();
});

window.addEventListener("beforeunload", (event) => {
  if (state.dirty) {
    event.preventDefault();
    event.returnValue = "";
  }
});

async function render() {
  setActiveNav();
  window.scrollTo(0, 0);
  const parts = (location.hash || "#/").replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  try {
    if (parts[0] === "new") await viewEditor({ mode: "add", category: parts[1] });
    else if (parts[0] === "edit") await viewEditor({ mode: "edit", category: parts[1], index: Number(parts[2]), slug: parts[3] });
    else if (parts[0] === "history") await viewHistory();
    else if (parts[0] === "gallery") await gallery.render(parts.slice(1));
    else if (parts[0] === "done") viewDone();
    else await viewList();
  } catch (error) {
    fill(app, errorBox(error.message, () => render()));
  }
}

// ---------------------------------------------------------------------------
// Product list

async function viewList() {
  fill(app, h("p", { class: "loading" }, "Loading products…"));
  const catalog = await loadCatalog(true);

  const listArea = h("div");
  const draw = () => {
    const q = state.search.trim().toLowerCase();
    fill(listArea, 
      ...catalog.categories.map((category) => {
        const variants = category.variants.filter((v) => !q || v.name.toLowerCase().includes(q) || v.slug.includes(q));
        if (q && variants.length === 0) return null;
        return h(
          "section",
          { class: "card" },
          h(
            "div",
            { class: "category-head" },
            h("h2", {}, category.name, h("span", { class: "muted small" }, ` · ${category.variants.length} products`)),
            h("a", { class: "button small", href: `#/new/${encodeURIComponent(category.slug)}` }, "+ Add product here"),
          ),
          h(
            "ul",
            { class: "product-list" },
            variants.map((v) =>
              h(
                "li",
                {},
                h(
                  "a",
                  {
                    class: "product-row",
                    href: `#/edit/${encodeURIComponent(category.slug)}/${v.index}/${encodeURIComponent(v.slug)}`,
                  },
                  thumbnail(v.images[0], v.name),
                  h(
                    "div",
                    {},
                    h("strong", {}, v.name, v.duplicateSlug ? h("span", { class: "badge", title: "Another product in this category has the same web address, so only the first one opens on the website." }, "Same web address as another product") : null),
                    h("span", { class: "muted" }, `${v.images.length} photo${v.images.length === 1 ? "" : "s"} · ${v.tagline}`),
                  ),
                  h("span", { class: "button secondary small" }, "Edit"),
                ),
              ),
            ),
          ),
        );
      }),
    );
  };

  const search = h("input", {
    class: "search",
    type: "text",
    placeholder: "Find a product by name…",
    "aria-label": "Find a product by name",
    value: state.search,
    oninput: (e) => {
      state.search = e.target.value;
      draw();
    },
  });

  fill(app, 
    h("h1", {}, "Products"),
    h("p", { class: "muted" }, "Pick a product to change it, or add a new one to a category. Changes appear on the website a few minutes after you publish."),
    h("div", { class: "toolbar" }, search),
    listArea,
  );
  draw();
}

// ---------------------------------------------------------------------------
// Add / edit form

function newForm(category) {
  return {
    mode: "add",
    original: null,
    category,
    name: "",
    tagline: "",
    description: "",
    highlights: [""],
    applications: [""],
    specs: [{ label: "", value: "" }],
    images: [],
    imagesChanged: false,
    errors: {},
    message: null,
  };
}

function editForm(category, variant) {
  return {
    mode: "edit",
    original: { category, index: variant.index, slug: variant.slug },
    category,
    name: variant.name,
    tagline: variant.tagline,
    description: variant.description,
    highlights: variant.highlights.length ? [...variant.highlights] : [""],
    applications: variant.applications.length ? [...variant.applications] : [""],
    specs: variant.specs.length ? variant.specs.map((s) => ({ ...s })) : [{ label: "", value: "" }],
    images: variant.images.map((img) => ({ kind: "existing", path: img.path, sha: img.sha, src: photoSrc(img) })),
    imagesChanged: false,
    errors: {},
    message: null,
  };
}

async function viewEditor(route) {
  fill(app, h("p", { class: "loading" }, "Loading…"));
  const catalog = await loadCatalog();
  const category = catalog.categories.find((c) => c.slug === route.category);
  if (!category) throw new ApiError("That category wasn't found. Go back to the product list.");

  if (route.mode === "add") {
    state.form = newForm(category.slug);
  } else {
    const variant = category.variants[route.index]?.slug === route.slug
      ? category.variants[route.index]
      : category.variants.find((v) => v.slug === route.slug);
    if (!variant) throw new ApiError("That product wasn't found. It may have been deleted. Go back to the product list.");
    state.form = editForm(category.slug, variant);
  }
  state.dirty = false;
  drawEditor();
}

function markDirty() {
  state.dirty = true;
}

function fieldError(name) {
  const message = state.form.errors[name];
  return message ? h("p", { class: "error-text", role: "alert" }, message) : null;
}

function textField({ name, label, hint, multiline = false }) {
  const form = state.form;
  const control = h(multiline ? "textarea" : "input", {
    id: `f-${name}`,
    type: multiline ? undefined : "text",
    value: form[name],
    oninput: (e) => {
      form[name] = e.target.value;
      markDirty();
      if (name === "name") updateAddressPreview();
    },
  });
  return h(
    "div",
    { class: `field${form.errors[name] ? " has-error" : ""}` },
    h("label", { for: `f-${name}` }, label),
    hint ? h("p", { class: "hint" }, hint) : null,
    control,
    fieldError(name),
  );
}

let addressPreview = null;

function updateAddressPreview() {
  if (!addressPreview) return;
  const form = state.form;
  const slug = form.mode === "add" ? slugify(form.name) : form.original.slug;
  addressPreview.textContent = productAddress(form.category, slug);
}

function linesField({ name, label, hint, addLabel }) {
  const form = state.form;
  const box = h("div", { class: `field${form.errors[name] ? " has-error" : ""}` });
  const draw = (focusLast = false) => {
    const rows = form[name].map((line, i) =>
      h(
        "div",
        { class: "line-row" },
        h("input", {
          type: "text",
          value: line,
          "aria-label": `${label} line ${i + 1}`,
          oninput: (e) => {
            form[name][i] = e.target.value;
            markDirty();
          },
        }),
        h(
          "button",
          {
            type: "button",
            class: "button secondary small",
            "aria-label": `Remove line ${i + 1}`,
            onclick: () => {
              form[name].splice(i, 1);
              if (form[name].length === 0) form[name].push("");
              markDirty();
              draw();
            },
          },
          "Remove",
        ),
      ),
    );
    fill(box, 
      h("span", { class: "label" }, label),
      hint ? h("p", { class: "hint" }, hint) : null,
      ...rows,
      h(
        "button",
        {
          type: "button",
          class: "link-button add-row",
          onclick: () => {
            form[name].push("");
            markDirty();
            draw(true);
          },
        },
        `+ ${addLabel}`,
      ),
      fieldError(name),
    );
    if (focusLast) box.querySelectorAll(".line-row input")[form[name].length - 1]?.focus();
  };
  draw();
  return box;
}

function specsField() {
  const form = state.form;
  const box = h("div", { class: `field${form.errors.specs ? " has-error" : ""}` });
  const draw = (focusLast = false) => {
    const rows = form.specs.map((spec, i) =>
      h(
        "div",
        { class: "spec-row" },
        h("input", {
          type: "text",
          class: "spec-label",
          placeholder: "Name, e.g. Working pressure",
          "aria-label": `Specification ${i + 1} name`,
          value: spec.label,
          oninput: (e) => {
            spec.label = e.target.value;
            markDirty();
          },
        }),
        h("input", {
          type: "text",
          class: "spec-value",
          placeholder: "Value, e.g. Up to 350 bar",
          "aria-label": `Specification ${i + 1} value`,
          value: spec.value,
          oninput: (e) => {
            spec.value = e.target.value;
            markDirty();
          },
        }),
        h(
          "button",
          {
            type: "button",
            class: "button secondary small",
            "aria-label": `Remove specification ${i + 1}`,
            onclick: () => {
              form.specs.splice(i, 1);
              if (form.specs.length === 0) form.specs.push({ label: "", value: "" });
              markDirty();
              draw();
            },
          },
          "Remove",
        ),
      ),
    );
    fill(box, 
      h("span", { class: "label" }, "Specifications"),
      h("p", { class: "hint" }, "Shown as a table on the product page. Each row needs a name and a value."),
      ...rows,
      h(
        "button",
        {
          type: "button",
          class: "link-button add-row",
          onclick: () => {
            form.specs.push({ label: "", value: "" });
            markDirty();
            draw(true);
          },
        },
        "+ Add a specification",
      ),
      fieldError("specs"),
    );
    if (focusLast) box.querySelectorAll(".spec-row .spec-label")[form.specs.length - 1]?.focus();
  };
  draw();
  return box;
}

// Photos -------------------------------------------------------------------

async function preparePhoto(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`"${file.name}" couldn't be opened. Please use a JPG or PNG photo.`);
  }
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, width, height);
  let blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") {
    // Some browsers can't make WebP; use JPEG on a white background instead.
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    ext = "jpg";
  }
  bitmap.close?.();
  if (!blob) throw new Error(`"${file.name}" couldn't be prepared. Please try another photo.`);
  return { kind: "new", blob, ext, src: URL.createObjectURL(blob), uploadedSha: null };
}

function photosField() {
  const form = state.form;
  const box = h("div", { class: `field${form.errors.images ? " has-error" : ""}` });
  const status = h("p", { class: "hint", "aria-live": "polite" });
  const fileInput = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });

  const addFiles = async (fileList) => {
    const files = [...fileList].filter(Boolean);
    if (files.length === 0) return;
    const room = MAX_IMAGES - form.images.length;
    if (room <= 0) {
      status.textContent = `A product can have at most ${MAX_IMAGES} photos. Remove one first.`;
      return;
    }
    const problems = [];
    let added = 0;
    for (const [i, file] of files.slice(0, room).entries()) {
      status.textContent = `Preparing photo ${i + 1} of ${Math.min(files.length, room)}…`;
      try {
        form.images.push(await preparePhoto(file));
        added++;
      } catch (error) {
        problems.push(error.message);
      }
    }
    if (files.length > room) problems.push(`Only ${room} more photo${room === 1 ? "" : "s"} fit, so the rest were skipped.`);
    if (added) {
      form.imagesChanged = true;
      markDirty();
    }
    draw();
    status.textContent = problems.join(" ");
  };

  fileInput.addEventListener("change", () => {
    addFiles(fileInput.files);
    fileInput.value = "";
  });

  const move = (from, to) => {
    const [item] = form.images.splice(from, 1);
    form.images.splice(to, 0, item);
    form.imagesChanged = true;
    markDirty();
    draw();
  };

  const draw = () => {
    const tiles = form.images.map((image, i) =>
      h(
        "div",
        { class: "photo" },
        h("img", { src: image.src, alt: `Photo ${i + 1}` }),
        h("div", { class: `photo-tag${i === 0 ? " main" : ""}` }, i === 0 ? "Main photo" : `Photo ${i + 1}`, image.kind === "new" ? " · new" : ""),
        h(
          "div",
          { class: "photo-actions" },
          h("button", { type: "button", class: "button secondary small", disabled: i === 0, "aria-label": `Move photo ${i + 1} earlier`, onclick: () => move(i, i - 1) }, "◀"),
          h("button", { type: "button", class: "button secondary small", disabled: i === form.images.length - 1, "aria-label": `Move photo ${i + 1} later`, onclick: () => move(i, i + 1) }, "▶"),
          h(
            "button",
            {
              type: "button",
              class: "button secondary small",
              "aria-label": `Remove photo ${i + 1}`,
              onclick: () => {
                form.images.splice(i, 1);
                form.imagesChanged = true;
                markDirty();
                draw();
              },
            },
            "Remove",
          ),
        ),
      ),
    );
    const drop = h(
      "div",
      { class: "dropzone" },
      h("p", { class: "mb10" }, "Drag photos here, or"),
      h("button", { type: "button", class: "button", disabled: form.images.length >= MAX_IMAGES, onclick: () => fileInput.click() }, "Choose photos…"),
      h("p", { class: "hint mt10" }, `${form.images.length} of ${MAX_IMAGES} photos. Large photos are made smaller automatically.`),
    );
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("dragging");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("dragging");
      addFiles(e.dataTransfer.files);
    });
    fill(box, 
      h("span", { class: "label" }, "Photos"),
      h("p", { class: "hint" }, "The first photo is the main one. Use ◀ ▶ to change the order. With more than one photo, the website shows them as a slideshow."),
      form.images.length ? h("div", { class: "photos" }, tiles) : h("p", { class: "muted" }, "No photos yet. The website shows a placeholder until you add one."),
      drop,
      fileInput,
      status,
      fieldError("images"),
    );
  };
  draw();
  return box;
}

// The whole form -------------------------------------------------------------

function drawEditor() {
  const form = state.form;
  const catalog = state.catalog;
  const isAdd = form.mode === "add";
  const originalCategory = form.original?.category;

  const categorySelect = h(
    "select",
    {
      id: "f-category",
      onchange: (e) => {
        form.category = e.target.value;
        markDirty();
        updateAddressPreview();
        moveNote.hidden = isAdd || form.category === originalCategory;
      },
    },
    catalog.categories.map((c) => h("option", { value: c.slug, selected: c.slug === form.category }, c.name)),
  );
  const moveNote = h(
    "p",
    { class: "notice warn", hidden: isAdd || form.category === originalCategory },
    "Moving the product to another category also changes its web address. Old links to it will stop working.",
  );

  addressPreview = h("span", { class: "address" });
  updateAddressPreview();

  const publishButton = h("button", { type: "button", class: "button big", onclick: () => publish() }, isAdd ? "Publish new product" : "Publish changes");

  fill(app, 
    h("p", {}, h("a", { href: "#/" }, "← Back to all products")),
    h("h1", {}, isAdd ? "Add a new product" : `Edit: ${form.name}`),
    form.message ? form.message : null,
    h(
      "section",
      { class: "card" },
      h(
        "div",
        { class: `field mt0${form.errors.category ? " has-error" : ""}` },
        h("label", { for: "f-category" }, "Category"),
        categorySelect,
        moveNote,
        fieldError("category"),
      ),
      textField({ name: "name", label: "Product name", hint: "As it should appear on the website, e.g. Hydraulic Die Clamp." }),
      h(
        "div",
        { class: "field" },
        h("span", { class: "label" }, "Web address"),
        h("p", { class: "hint" }, isAdd ? "Made from the product name automatically." : "Stays the same when you rename the product, so existing links keep working."),
        addressPreview,
      ),
      textField({ name: "tagline", label: "Short tagline", hint: "One line shown under the product name." }),
      textField({ name: "description", label: "Description", hint: "A short paragraph about the product.", multiline: true }),
    ),
    h("section", { class: "card" }, photosField()),
    h(
      "section",
      { class: "card" },
      linesField({ name: "highlights", label: "Key features", hint: "One feature per line.", addLabel: "Add a feature" }),
      linesField({ name: "applications", label: "Typical applications", hint: "One use per line.", addLabel: "Add an application" }),
      specsField(),
    ),
    h(
      "div",
      { class: "actions" },
      publishButton,
      h("a", { class: "button secondary big", href: "#/" }, "Cancel"),
    ),
    isAdd
      ? null
      : h(
          "section",
          { class: "card danger-zone" },
          h("h2", {}, "Delete this product"),
          h("p", { class: "muted" }, "Removes the product and its photos from the website. You can undo this from Recent changes straight afterwards."),
          fieldError("delete"),
          h("button", { type: "button", class: "button danger", onclick: () => removeProduct() }, "Delete this product"),
        ),
  );
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("A photo couldn't be read."));
    reader.readAsDataURL(blob);
  });
}

async function publish() {
  const form = state.form;
  form.errors = {};
  form.message = null;
  try {
    const fresh = form.images.filter((img) => img.kind === "new" && !img.uploadedSha);
    for (const [i, image] of fresh.entries()) {
      showOverlay(`Uploading photo ${i + 1} of ${fresh.length}…`);
      const base64 = await blobToBase64(image.blob);
      const result = await api("/api/upload", {
        method: "POST",
        rawBody: `{"content":"${base64}","encoding":"base64"}`,
      });
      image.uploadedSha = result.sha;
    }

    showOverlay("Publishing…");
    const result = await api("/api/save", {
      method: "POST",
      body: {
        original: form.original,
        category: form.category,
        product: {
          name: form.name,
          tagline: form.tagline,
          description: form.description,
          highlights: form.highlights,
          applications: form.applications,
          specs: form.specs,
        },
        images: form.imagesChanged
          ? form.images.map((img) => (img.kind === "existing" ? { path: img.path } : { blobSha: img.uploadedSha, ext: img.ext }))
          : null,
      },
    });
    hideOverlay();
    state.dirty = false;
    state.catalog = null;
    if (result.nothingChanged) {
      form.message = h("div", { class: "notice success" }, "Nothing was changed, so there was nothing to publish.");
      drawEditor();
      return;
    }
    state.lastResult = {
      title: form.mode === "add" ? "New product published" : "Changes published",
      url: result.url,
      name: form.name,
    };
    location.hash = "#/done";
  } catch (error) {
    hideOverlay();
    form.errors = error.fields ?? {};
    form.message = errorBox(
      error.fields && Object.keys(error.fields).length
        ? "Please fix the highlighted parts of the form, then publish again."
        : error.message,
    );
    if (error.stale) {
      form.message.append(h("p", { class: "mt10" }, h("a", { class: "button secondary small", href: "#/" }, "Back to the product list")));
    }
    drawEditor();
  }
}

async function removeProduct() {
  const form = state.form;
  if (!confirm(`Delete "${form.name}" and its photos from the website?\n\nYou can undo this from Recent changes straight afterwards.`)) return;
  form.errors = {};
  form.message = null;
  try {
    showOverlay("Deleting…");
    await api("/api/delete", { method: "POST", body: form.original });
    hideOverlay();
    state.dirty = false;
    state.catalog = null;
    state.lastResult = { title: "Product deleted", url: null, name: form.name, deleted: true };
    location.hash = "#/done";
  } catch (error) {
    hideOverlay();
    form.errors = error.fields ?? {};
    form.message = errorBox(error.message);
    drawEditor();
  }
}

// ---------------------------------------------------------------------------
// After publishing

function viewDone() {
  const result = state.lastResult;
  if (!result) {
    location.hash = "#/";
    return;
  }
  fill(app, 
    h(
      "section",
      { class: "card done" },
      h("div", { class: "tick", "aria-hidden": "true" }, "✓"),
      h("h1", { class: "mt14" }, result.title),
      h(
        "p",
        {},
        result.deleted
          ? `"${result.name}" will disappear from the website in about 3 to 5 minutes.`
          : `The website will show this in about 3 to 5 minutes.`,
      ),
      h("p", { class: "muted small" }, "Made a mistake? Open Recent changes and press Undo."),
      h(
        "div",
        { class: "actions" },
        result.url ? h("a", { class: "button", href: result.url, target: "_blank", rel: "noopener" }, "View on the website ↗") : null,
        h("a", { class: "button secondary", href: "#/" }, "Back to all products"),
        h("a", { class: "button secondary", href: "#/history" }, "Recent changes"),
      ),
    ),
  );
}

// ---------------------------------------------------------------------------
// Recent changes and undo

async function viewHistory(message = null) {
  fill(app, h("p", { class: "loading" }, "Loading recent changes…"));
  const { changes } = await api("/api/history");
  fill(app, 
    h("h1", {}, "Recent changes"),
    h("p", { class: "muted" }, "The latest changes to the website, newest first. Only the most recent change made in this editor can be undone here."),
    message,
    h(
      "ul",
      { class: "history" },
      changes.map((change) =>
        h(
          "li",
          {},
          h(
            "div",
            {},
            h("strong", { class: change.byEditor ? "" : "code" }, change.title),
            h("div", { class: "muted small" }, `${formatDate(change.date)} · ${change.who}`),
          ),
          change.canUndo
            ? h(
                "button",
                {
                  type: "button",
                  class: "button secondary",
                  onclick: async () => {
                    if (!confirm(`Undo "${change.title}"?`)) return;
                    try {
                      showOverlay("Undoing…");
                      await api("/api/undo", { method: "POST", body: { sha: change.sha } });
                      hideOverlay();
                      state.catalog = null;
                      await viewHistory(h("div", { class: "notice success" }, "Undone. The website will update in about 3 to 5 minutes."));
                    } catch (error) {
                      hideOverlay();
                      await viewHistory(errorBox(error.message));
                    }
                  },
                },
                "Undo",
              )
            : null,
        ),
      ),
    ),
  );
}

// ---------------------------------------------------------------------------
// Start

(async function start() {
  try {
    state.session = await api("/api/session");
    document.getElementById("who").textContent = `Signed in as ${state.session.email}`;
    document.getElementById("site-link").href = siteUrl();
  } catch (error) {
    fill(app, errorBox(error.message, () => location.reload()));
    return;
  }
  render();
})();

