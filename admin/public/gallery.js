// Gallery tab: upload videos straight to the website's Gallery page.
// Files go to the R2 bucket through this editor's /api/gallery routes; nothing
// is stored in GitHub. The website shows changes within about 5 minutes.

const THUMB_MAX_WIDTH = 1280;
const BIG_VIDEO_BYTES = 500 * 1024 * 1024;
const VIDEO_EXTENSIONS = ["mp4", "webm", "mov"];

export function createGallery({ h, fill, app, api, errorBox, showOverlay, hideOverlay, state }) {
  let notice = null; // message to show on the list after an action
  let form = null;

  // -------------------------------------------------------------------------
  // Helpers

  const fileUrl = (file) => `/api/gallery/file?key=${encodeURIComponent(file.key)}&v=${encodeURIComponent(file.etag ?? "")}`;

  function formatSize(bytes) {
    if (!bytes && bytes !== 0) return "";
    const units = ["bytes", "KB", "MB", "GB"];
    let value = bytes;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit++;
    }
    return `${value.toFixed(unit < 2 ? 0 : 1)} ${units[unit]}`;
  }

  function humanize(slug) {
    const text = slug.replace(/[-_]+/g, " ").trim();
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function success(text) {
    return h("div", { class: "notice success", role: "status" }, text);
  }

  async function putBinary(path, blob) {
    let response;
    try {
      response = await fetch(path, {
        method: "PUT",
        headers: { "X-Requested-With": "product-editor", "Content-Type": "application/octet-stream" },
        body: blob,
        credentials: "same-origin",
      });
    } catch {
      const error = new Error("The connection dropped while uploading.");
      error.retryable = true;
      throw error;
    }
    let data = null;
    try {
      data = await response.json();
    } catch {
      // not JSON: usually the sign-in page after the session ran out
    }
    if (!response.ok || !data) {
      const error = new Error(data?.error ?? "Your sign-in may have expired. Please reload the page.");
      error.retryable = response.status >= 500;
      throw error;
    }
    return data;
  }

  async function withRetries(task) {
    for (let attempt = 1; ; attempt++) {
      try {
        return await task();
      } catch (error) {
        if (!error.retryable || attempt >= 4) throw error;
        await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
      }
    }
  }

  /** Uploads a file in 10 MB pieces (one piece for small files), reporting progress. */
  async function uploadFile(key, blob, onProgress) {
    const start = await api("/api/gallery/upload/start", { method: "POST", body: { key, size: blob.size } });
    if (start.mode === "single") {
      await withRetries(() => putBinary(`/api/gallery/upload/single?key=${encodeURIComponent(key)}`, blob));
      onProgress(blob.size, blob.size);
      return;
    }
    const parts = [];
    let sent = 0;
    try {
      for (let partNumber = 1, offset = 0; offset < blob.size; partNumber++, offset += start.partSize) {
        const chunk = blob.slice(offset, Math.min(offset + start.partSize, blob.size));
        const query = `key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(start.uploadId)}&part=${partNumber}`;
        const part = await withRetries(() => putBinary(`/api/gallery/upload/part?${query}`, chunk));
        parts.push({ partNumber: part.partNumber, etag: part.etag });
        sent += chunk.size;
        onProgress(sent, blob.size);
      }
      await api("/api/gallery/upload/complete", { method: "POST", body: { key, uploadId: start.uploadId, parts } });
    } catch (error) {
      api("/api/gallery/upload/abort", { method: "POST", body: { key, uploadId: start.uploadId } }).catch(() => {});
      throw error;
    }
  }

  function waitFor(target, event, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
      target.addEventListener(event, () => { clearTimeout(timer); resolve(); }, { once: true });
      target.addEventListener("error", () => { clearTimeout(timer); reject(new Error("error")); }, { once: true });
    });
  }

  function canvasToJpeg(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  }

  /** A JPEG of the frame currently shown in a <video> element. */
  async function frameOf(video) {
    if (!video.videoWidth) throw new Error("no frame");
    const scale = Math.min(1, THUMB_MAX_WIDTH / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToJpeg(canvas);
    if (!blob) throw new Error("no frame");
    return blob;
  }

  /** Picks a frame about 1 second in (or 10% for very short clips). */
  async function autoFrame(video) {
    if (video.readyState < 2) await waitFor(video, "loadeddata");
    const target = Math.min(1, (video.duration || 2) * 0.1);
    if (Math.abs(video.currentTime - target) > 0.05) {
      video.currentTime = target;
      await waitFor(video, "seeked");
    }
    return frameOf(video);
  }

  async function photoToJpeg(file) {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, THUMB_MAX_WIDTH / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await canvasToJpeg(canvas);
    if (!blob) throw new Error("This photo couldn't be prepared.");
    return blob;
  }

  // -------------------------------------------------------------------------
  // List

  function thumbnailBox(item) {
    return item.thumbnail
      ? h("img", { class: "video-thumb", src: fileUrl(item.thumbnail), alt: "", loading: "lazy" })
      : h("span", { class: "video-thumb empty", "aria-hidden": "true" }, "▶");
  }

  async function act(message, request) {
    try {
      showOverlay(message);
      await request();
      hideOverlay();
      return true;
    } catch (error) {
      hideOverlay();
      notice = errorBox(error.message);
      await viewList();
      return false;
    }
  }

  function listedRow(video, index, count) {
    return h(
      "li",
      { class: "video-row" },
      thumbnailBox(video),
      h(
        "div",
        { class: "video-info" },
        h("strong", {}, video.title),
        video.description ? h("p", { class: "muted small clamp" }, video.description) : null,
        video.video
          ? h("span", { class: "muted small" }, `Position ${index + 1} · ${formatSize(video.video.size)}`)
          : h("span", { class: "badge" }, "Video file missing: open Edit and upload it again"),
      ),
      h(
        "div",
        { class: "video-actions" },
        h("button", { type: "button", class: "button secondary small", disabled: index === 0, "aria-label": `Move "${video.title}" up`, onclick: () => move(video.slug, "up") }, "▲"),
        h("button", { type: "button", class: "button secondary small", disabled: index === count - 1, "aria-label": `Move "${video.title}" down`, onclick: () => move(video.slug, "down") }, "▼"),
        h("a", { class: "button secondary small", href: `#/gallery/edit/${encodeURIComponent(video.slug)}` }, "Edit"),
        h("button", { type: "button", class: "button secondary small", onclick: () => unlist(video) }, "Remove"),
      ),
    );
  }

  function unlistedRow(item) {
    return h(
      "li",
      { class: "video-row" },
      thumbnailBox(item),
      h(
        "div",
        { class: "video-info" },
        h("strong", {}, humanize(item.slug)),
        h("span", { class: "muted small" }, `${formatSize(item.video.size)} · uploaded ${new Date(item.uploaded).toLocaleDateString("en-IN", { dateStyle: "medium" })}`),
      ),
      h(
        "div",
        { class: "video-actions" },
        h("a", { class: "button small", href: `#/gallery/restore/${encodeURIComponent(item.slug)}` }, "Put back on website"),
        h("button", { type: "button", class: "button danger small", onclick: () => deleteForever(item) }, "Delete forever"),
      ),
    );
  }

  async function move(slug, direction) {
    if (await act("Saving the new order…", () => api("/api/gallery/move", { method: "POST", body: { slug, direction } }))) {
      notice = success("Order saved. The website shows it within about 5 minutes.");
      await viewList();
    }
  }

  async function unlist(video) {
    if (!confirm(`Remove "${video.title}" from the website?\n\nThe video file is kept, so you can put it back later from "Not on the website".`)) return;
    if (await act("Removing…", () => api("/api/gallery/unlist", { method: "POST", body: { slug: video.slug } }))) {
      notice = success(`"${video.title}" was removed. It disappears from the website within about 5 minutes.`);
      await viewList();
    }
  }

  async function deleteForever(item) {
    if (!confirm(`Permanently delete the video "${humanize(item.slug)}"?\n\nThis can't be undone.`)) return;
    if (await act("Deleting…", () => api("/api/gallery/delete", { method: "POST", body: { slug: item.slug } }))) {
      notice = success("The video file was deleted.");
      await viewList();
    }
  }

  async function viewList() {
    const message = notice;
    notice = null;
    fill(app, h("p", { class: "loading" }, "Loading the gallery…"));
    const data = await api("/api/gallery");
    fill(
      app,
      h(
        "div",
        { class: "category-head" },
        h("h1", { class: "m0" }, "Gallery videos"),
        h("a", { class: "button", href: "#/gallery/new" }, "+ Add a video"),
      ),
      h("p", { class: "muted" }, "These videos play on the website's Gallery page, in this order. Changes show there within about 5 minutes."),
      message,
      h(
        "section",
        { class: "card" },
        data.videos.length
          ? h("ul", { class: "video-list" }, data.videos.map((video, i) => listedRow(video, i, data.videos.length)))
          : h("p", { class: "muted m0" }, "No videos on the website yet. Press “Add a video” to upload the first one."),
      ),
      data.unlisted.length
        ? h(
            "section",
            { class: "card" },
            h("h2", {}, "Not on the website"),
            h("p", { class: "muted" }, "Videos that were removed from the website, or uploads that didn't finish publishing. They are still stored, so you can put them back."),
            h("ul", { class: "video-list" }, data.unlisted.map(unlistedRow)),
          )
        : null,
    );
  }

  // -------------------------------------------------------------------------
  // Add / edit / put back

  function markDirty() {
    state.dirty = true;
  }

  async function viewEditor(mode, slug) {
    fill(app, h("p", { class: "loading" }, "Loading…"));
    let existing = null;
    if (mode !== "add") {
      const data = await api("/api/gallery");
      existing = mode === "edit" ? data.videos.find((v) => v.slug === slug) : data.unlisted.find((v) => v.slug === slug);
      if (!existing) throw new Error("That video wasn't found. It may have been changed or deleted. Go back to the gallery list.");
    }
    form = {
      mode,
      slug: existing?.slug ?? null,
      title: existing?.title ?? (mode === "restore" ? humanize(slug) : ""),
      description: existing?.description ?? "",
      existing,
      videoFile: null,
      videoUrl: null,
      thumbBlob: null,
      thumbUrl: null,
      thumbNote: "",
      errors: {},
      message: null,
    };
    state.dirty = mode === "restore";
    drawEditor();
  }

  function fieldError(name) {
    return form.errors[name] ? h("p", { class: "error-text", role: "alert" }, form.errors[name]) : null;
  }

  function videoWarnings(file) {
    const notes = [];
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "mov") notes.push("MOV videos often don't play in Chrome or on Android phones. If you can, convert it to MP4 first.");
    if (file.size > BIG_VIDEO_BYTES) {
      notes.push(`This video is large (${formatSize(file.size)}). It will upload, but visitors may wait before it plays. Compressing it with HandBrake (preset “Fast 1080p30”) usually makes it 5 to 10 times smaller.`);
    }
    return notes;
  }

  async function chooseVideo(file) {
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!VIDEO_EXTENSIONS.includes(ext)) {
      form.errors.video = "Please choose an MP4, WebM or MOV video.";
      drawEditor();
      return;
    }
    if (file.size > 5 * 1024 * 1024 * 1024) {
      form.errors.video = "This video is larger than 5 GB. Please compress it (for example with HandBrake) and try again.";
      drawEditor();
      return;
    }
    if (form.videoUrl) URL.revokeObjectURL(form.videoUrl);
    form.videoFile = file;
    form.videoUrl = URL.createObjectURL(file);
    form.errors.video = "";
    if (!form.title) form.title = humanize(file.name.replace(/\.[^.]+$/, ""));
    markDirty();
    drawEditor();
    // Make a thumbnail from the new video automatically.
    const video = document.querySelector("#video-preview");
    try {
      setThumb(await autoFrame(video), "Made from the video. Pause the video at another moment and press “Use this moment” to change it.");
    } catch {
      form.thumbNote = "A picture couldn't be taken from this video (this browser can't play it). You can choose a photo instead, or leave it without one.";
      drawEditor();
    }
  }

  function setThumb(blob, note) {
    if (form.thumbUrl) URL.revokeObjectURL(form.thumbUrl);
    form.thumbBlob = blob;
    form.thumbUrl = URL.createObjectURL(blob);
    form.thumbNote = note;
    markDirty();
    drawEditor();
  }

  function drawEditor() {
    const isAdd = form.mode === "add";
    const videoSrc = form.videoUrl ?? (form.existing?.video ? fileUrl(form.existing.video) : null);
    const thumbSrc = form.thumbUrl ?? (form.existing?.thumbnail ? fileUrl(form.existing.thumbnail) : null);

    const videoInput = h("input", { type: "file", accept: "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov", hidden: true });
    videoInput.addEventListener("change", () => videoInput.files[0] && chooseVideo(videoInput.files[0]));
    const photoInput = h("input", { type: "file", accept: "image/*", hidden: true });
    photoInput.addEventListener("change", async () => {
      const file = photoInput.files[0];
      if (!file) return;
      try {
        setThumb(await photoToJpeg(file), "Your photo will be used as the thumbnail.");
      } catch {
        form.thumbNote = "That photo couldn't be opened. Please use a JPG or PNG.";
        drawEditor();
      }
    });

    const previewVideo = videoSrc
      ? h("video", { id: "video-preview", class: "video-preview", src: videoSrc, controls: true, preload: "metadata", playsinline: true })
      : null;

    const useMoment = async () => {
      const video = document.querySelector("#video-preview");
      try {
        if (video.readyState < 2) await waitFor(video, "loadeddata");
        setThumb(await frameOf(video), "Made from the moment you picked.");
      } catch {
        form.thumbNote = "A picture couldn't be taken from this video. Please choose a photo instead.";
        drawEditor();
      }
    };

    const drop = h(
      "div",
      { class: "dropzone" },
      h("p", { class: "mb10" }, isAdd && !form.videoFile ? "Drag the video here, or" : "Want to use a different video file?"),
      h("button", { type: "button", class: isAdd && !form.videoFile ? "button" : "button secondary", onclick: () => videoInput.click() }, isAdd && !form.videoFile ? "Choose a video…" : "Replace the video…"),
      h("p", { class: "hint mt10" }, "MP4 works best. Up to 5 GB."),
    );
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("dragging"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("dragging"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      drop.classList.remove("dragging");
      if (e.dataTransfer.files[0]) chooseVideo(e.dataTransfer.files[0]);
    });

    const titleInput = h("input", { id: "g-title", type: "text", value: form.title, oninput: (e) => { form.title = e.target.value; markDirty(); } });
    const descInput = h("textarea", { id: "g-description", value: form.description, oninput: (e) => { form.description = e.target.value; markDirty(); } });

    const heading = isAdd ? "Add a video" : form.mode === "edit" ? `Edit: ${form.existing.title}` : "Put a video back on the website";

    fill(
      app,
      h("p", {}, h("a", { href: "#/gallery" }, "← Back to the gallery")),
      h("h1", {}, heading),
      form.message,
      h(
        "section",
        { class: "card" },
        h("span", { class: "label" }, "Video"),
        form.videoFile
          ? h("p", { class: "hint" }, `${form.videoFile.name} · ${formatSize(form.videoFile.size)}`)
          : form.existing?.video
            ? h("p", { class: "hint" }, `Current video · ${formatSize(form.existing.video.size)}`)
            : null,
        previewVideo,
        form.videoFile ? videoWarnings(form.videoFile).map((text) => h("p", { class: "notice warn" }, text)) : null,
        drop,
        videoInput,
        fieldError("video"),
      ),
      h(
        "section",
        { class: "card" },
        h("div", { class: `field mt0${form.errors.title ? " has-error" : ""}` }, h("label", { for: "g-title" }, "Title"), h("p", { class: "hint" }, "Shown under the video on the website."), titleInput, fieldError("title")),
        h("div", { class: `field${form.errors.description ? " has-error" : ""}` }, h("label", { for: "g-description" }, "Description (optional)"), h("p", { class: "hint" }, "A sentence or two shown while the video plays."), descInput, fieldError("description")),
      ),
      h(
        "section",
        { class: "card" },
        h("span", { class: "label" }, "Thumbnail"),
        h("p", { class: "hint" }, "The picture shown on the website before the video is played."),
        thumbSrc ? h("img", { class: "thumb-preview", src: thumbSrc, alt: "Thumbnail" }) : h("p", { class: "muted" }, "No thumbnail yet. The website will show a play icon."),
        form.thumbNote ? h("p", { class: "hint mt10" }, form.thumbNote) : null,
        h(
          "div",
          { class: "actions mt10" },
          videoSrc ? h("button", { type: "button", class: "button secondary small", onclick: useMoment }, "Use this moment of the video") : null,
          h("button", { type: "button", class: "button secondary small", onclick: () => photoInput.click() }, "Use a photo instead…"),
        ),
        photoInput,
      ),
      h(
        "div",
        { class: "actions" },
        h("button", { type: "button", class: "button big", onclick: publish }, isAdd ? "Publish video" : form.mode === "edit" ? "Publish changes" : "Put back on website"),
        h("a", { class: "button secondary big", href: "#/gallery" }, "Cancel"),
      ),
    );
  }

  async function publish() {
    form.errors = {};
    form.message = null;
    if (!form.title.trim()) form.errors.title = "Please enter a title for the video.";
    if (form.mode === "add" && !form.videoFile) form.errors.video = "Please choose a video to upload.";
    if (Object.keys(form.errors).length) {
      form.message = errorBox("Please fix the highlighted parts, then publish again.");
      drawEditor();
      return;
    }
    try {
      showOverlay("Getting ready…");
      let slug = form.slug;
      if (!slug) slug = (await api("/api/gallery/new-name", { method: "POST", body: { title: form.title } })).slug;
      const uploaded = [];
      if (form.videoFile) {
        const ext = form.videoFile.name.split(".").pop().toLowerCase();
        const key = `gallery/${slug}.${ext}`;
        await uploadFile(key, form.videoFile, (sent, total) =>
          showOverlay(`Uploading the video… ${Math.floor((sent / total) * 100)}% (${formatSize(sent)} of ${formatSize(total)})`),
        );
        uploaded.push(key);
      }
      if (form.thumbBlob) {
        const key = `gallery/${slug}.jpg`;
        showOverlay("Uploading the thumbnail…");
        await uploadFile(key, form.thumbBlob, () => {});
        uploaded.push(key);
      }
      showOverlay("Publishing…");
      await api("/api/gallery/save", { method: "POST", body: { slug, title: form.title, description: form.description, uploaded } });
      hideOverlay();
      state.dirty = false;
      const verb = form.mode === "add" ? "published" : form.mode === "edit" ? "updated" : "put back";
      notice = success(`“${form.title.trim()}” was ${verb}. It shows on the website's Gallery page within about 5 minutes.`);
      location.hash = "#/gallery";
    } catch (error) {
      hideOverlay();
      form.errors = error.fields ?? {};
      form.message = errorBox(error.message);
      drawEditor();
    }
  }

  return {
    async render(parts) {
      if (parts[0] === "new") return viewEditor("add");
      if (parts[0] === "edit" && parts[1]) return viewEditor("edit", parts[1]);
      if (parts[0] === "restore" && parts[1]) return viewEditor("restore", parts[1]);
      return viewList();
    },
  };
}
