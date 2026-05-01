const STORAGE_KEY = "facetry.session.v1";

const state = {
  looks: [],
  activeCategory: "All",
  originalImage: "",
  results: {},
  generating: false,
  stopRequested: false,
  apiReady: false
};

const elements = {
  modelStatus: document.querySelector("#modelStatus"),
  uploadZone: document.querySelector("#uploadZone"),
  imageInput: document.querySelector("#imageInput"),
  uploadEmpty: document.querySelector("#uploadEmpty"),
  originalPreview: document.querySelector("#originalPreview"),
  generateAllButton: document.querySelector("#generateAllButton"),
  pauseButton: document.querySelector("#pauseButton"),
  clearSessionButton: document.querySelector("#clearSessionButton"),
  progressText: document.querySelector("#progressText"),
  progressDetail: document.querySelector("#progressDetail"),
  progressBar: document.querySelector("#progressBar"),
  galleryCount: document.querySelector("#galleryCount"),
  filterRow: document.querySelector("#filterRow"),
  galleryGrid: document.querySelector("#galleryGrid"),
  compareDialog: document.querySelector("#compareDialog"),
  closeDialogButton: document.querySelector("#closeDialogButton"),
  dialogTitle: document.querySelector("#dialogTitle"),
  dialogOriginal: document.querySelector("#dialogOriginal"),
  dialogEdited: document.querySelector("#dialogEdited"),
  dialogEditedCaption: document.querySelector("#dialogEditedCaption")
};

function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state.originalImage = parsed.originalImage || "";
    state.results = parsed.results || {};
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function saveSession() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        originalImage: state.originalImage,
        results: state.results
      })
    );
  } catch {
    setProgress(
      "Storage is full.",
      "The current gallery is still visible, but some images may not restore after refresh."
    );
  }
}

function setProgress(text, detail = "") {
  elements.progressText.textContent = text;
  elements.progressDetail.textContent = detail;

  const completed = state.looks.filter((look) => state.results[look.id]?.status === "done").length;
  const percent = state.looks.length ? Math.round((completed / state.looks.length) * 100) : 0;
  elements.progressBar.style.width = `${percent}%`;
  elements.galleryCount.textContent = `${completed} / ${state.looks.length || 20}`;
}

function setApiStatus(health) {
  state.apiReady = Boolean(health.apiKeyConfigured);
  elements.modelStatus.textContent = state.apiReady
    ? `Ready: ${health.model}`
    : "API key needed";
  elements.modelStatus.classList.toggle("ready", state.apiReady);
  elements.modelStatus.classList.toggle("missing", !state.apiReady);
}

function categories() {
  return ["All", ...new Set(state.looks.map((look) => look.category))];
}

function renderFilters() {
  elements.filterRow.innerHTML = "";
  for (const category of categories()) {
    const button = document.createElement("button");
    button.className = `filter-button${category === state.activeCategory ? " active" : ""}`;
    button.type = "button";
    button.textContent = category;
    button.addEventListener("click", () => {
      state.activeCategory = category;
      render();
    });
    elements.filterRow.append(button);
  }
}

function statusText(result) {
  if (!state.originalImage) return "Waiting for upload";
  if (!result) return "Ready";
  if (result.status === "queued") return "Queued";
  if (result.status === "generating") return "Generating";
  if (result.status === "done") return "Done";
  if (result.status === "error") return "Needs retry";
  return "Ready";
}

function renderGallery() {
  elements.galleryGrid.innerHTML = "";

  const visibleLooks = state.looks.filter(
    (look) => state.activeCategory === "All" || look.category === state.activeCategory
  );

  for (const look of visibleLooks) {
    const result = state.results[look.id];
    const card = document.createElement("article");
    card.className = "look-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "card-image-wrap";

    if (result?.imageDataUrl) {
      const image = document.createElement("img");
      image.src = result.imageDataUrl;
      image.alt = `${look.title} generated preview`;
      image.loading = "lazy";
      imageWrap.append(image);
      imageWrap.addEventListener("click", () => openCompare(look));
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "image-placeholder";
      placeholder.textContent =
        result?.status === "generating"
          ? "Creating a realistic preview..."
          : "Upload a selfie, then generate this look.";
      imageWrap.append(placeholder);
    }

    const badge = document.createElement("span");
    badge.className = `status-badge ${result?.status || ""}`;
    badge.textContent = statusText(result);
    imageWrap.append(badge);

    const body = document.createElement("div");
    body.className = "card-body";

    const kicker = document.createElement("div");
    kicker.className = "card-kicker";
    kicker.textContent = look.category;

    const titleRow = document.createElement("div");
    titleRow.className = "card-title-row";

    const title = document.createElement("h3");
    title.textContent = look.title;

    const button = document.createElement("button");
    button.className = "mini-button";
    button.type = "button";
    button.textContent = result?.status === "done" ? "Regenerate" : "Generate";
    button.disabled = !state.originalImage || state.generating;
    button.addEventListener("click", () => generateOne(look.id));

    titleRow.append(title, button);

    if (result?.status === "done") {
      const download = document.createElement("button");
      download.className = "mini-button";
      download.type = "button";
      download.textContent = "Download";
      download.addEventListener("click", () => downloadResult(look));
      titleRow.append(download);
    }

    const summary = document.createElement("p");
    summary.className = "card-summary";
    summary.textContent = look.summary;

    body.append(kicker, titleRow, summary);

    if (result?.status === "error") {
      const error = document.createElement("div");
      error.className = "card-error";
      error.textContent = result.error || "Could not generate this preview.";
      body.append(error);
    }

    card.append(imageWrap, body);
    elements.galleryGrid.append(card);
  }
}

function renderUpload() {
  const hasImage = Boolean(state.originalImage);
  elements.uploadZone.classList.toggle("has-image", hasImage);
  elements.originalPreview.src = state.originalImage || "";
  elements.generateAllButton.disabled = !hasImage || state.generating;
  elements.pauseButton.disabled = !state.generating;
}

function render() {
  renderUpload();
  renderFilters();
  renderGallery();
  setProgress(
    state.originalImage ? "Ready to generate previews." : "Upload a selfie to begin.",
    state.originalImage
      ? "Generate the full set, or create individual looks from the gallery."
      : "Results are saved in this browser using local storage."
  );
}

async function readImageFile(file) {
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setProgress("Unsupported file.", "Please upload a JPEG, PNG, or WebP image.");
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    setProgress("Image is too large.", "Please use a photo under 10 MB.");
    return;
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });

  state.originalImage = dataUrl;
  state.results = {};
  saveSession();
  render();
}

async function requestGeneration(look) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      lookId: look.id,
      imageDataUrl: state.originalImage
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload.upstreamError || payload.provider || "";
    const message = [payload.error || "Could not generate this preview.", detail]
      .filter(Boolean)
      .join(" ");
    throw new Error(message);
  }
  return payload;
}

async function generateOne(lookId) {
  const look = state.looks.find((item) => item.id === lookId);
  if (!look || !state.originalImage) return;

  state.generating = true;
  state.stopRequested = false;
  state.results[look.id] = { status: "generating" };
  setProgress(`Generating ${look.title}...`, "This may take a moment.");
  renderUpload();
  renderGallery();

  try {
    const payload = await requestGeneration(look);
    state.results[look.id] = {
      status: "done",
      imageDataUrl: payload.imageDataUrl,
      generatedAt: new Date().toISOString()
    };
    saveSession();
    setProgress(`${look.title} is ready.`, "Open the card to compare before and after.");
  } catch (error) {
    state.results[look.id] = {
      status: "error",
      error: error instanceof Error ? error.message : "Could not generate this preview."
    };
    setProgress("Generation failed.", state.results[look.id].error);
  } finally {
    state.generating = false;
    render();
  }
}

async function generateAll() {
  if (!state.originalImage || state.generating) return;

  state.generating = true;
  state.stopRequested = false;
  elements.generateAllButton.disabled = true;
  elements.pauseButton.disabled = false;

  const pendingLooks = state.looks.filter((look) => state.results[look.id]?.status !== "done");
  for (const look of pendingLooks) {
    state.results[look.id] = { status: "queued" };
  }
  renderGallery();

  let completedThisRun = 0;
  const queue = [...pendingLooks];
  const workerCount = Math.min(2, queue.length);

  async function worker() {
    while (queue.length && !state.stopRequested) {
      const look = queue.shift();
      state.results[look.id] = { status: "generating" };
      setProgress(
        `Generating ${look.title}...`,
        `${completedThisRun} of ${pendingLooks.length} finished in this run.`
      );
      renderGallery();

      try {
        const payload = await requestGeneration(look);
        state.results[look.id] = {
          status: "done",
          imageDataUrl: payload.imageDataUrl,
          generatedAt: new Date().toISOString()
        };
        completedThisRun += 1;
        saveSession();
      } catch (error) {
        state.results[look.id] = {
          status: "error",
          error: error instanceof Error ? error.message : "Could not generate this preview."
        };
        completedThisRun += 1;
        saveSession();
      }

      renderGallery();
    }
  }

  await Promise.all(Array.from({ length: workerCount }, worker));

  for (const [lookId, result] of Object.entries(state.results)) {
    if (result.status === "queued") {
      state.results[lookId] = { status: "idle" };
    }
  }

  state.generating = false;
  elements.pauseButton.disabled = true;
  render();
  setProgress(
    state.stopRequested ? "Generation queue stopped." : "Gallery generation finished.",
    state.stopRequested
      ? "You can resume by pressing Generate full set again."
      : "Open any finished card to compare before and after."
  );
  saveSession();
}

function openCompare(look) {
  const result = state.results[look.id];
  if (!state.originalImage || !result?.imageDataUrl) return;

  elements.dialogTitle.textContent = look.title;
  elements.dialogOriginal.src = state.originalImage;
  elements.dialogEdited.src = result.imageDataUrl;
  elements.dialogEditedCaption.textContent = look.title;
  elements.compareDialog.showModal();
}

function downloadResult(look) {
  const result = state.results[look.id];
  if (!result?.imageDataUrl) return;

  const link = document.createElement("a");
  link.href = result.imageDataUrl;
  link.download = `facetry-${look.id}.png`;
  document.body.append(link);
  link.click();
  link.remove();
}

function wireEvents() {
  elements.imageInput.addEventListener("change", (event) => {
    readImageFile(event.target.files?.[0]);
    event.target.value = "";
  });

  for (const eventName of ["dragenter", "dragover"]) {
    elements.uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.uploadZone.classList.add("dragging");
    });
  }

  for (const eventName of ["dragleave", "drop"]) {
    elements.uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      elements.uploadZone.classList.remove("dragging");
    });
  }

  elements.uploadZone.addEventListener("drop", (event) => {
    readImageFile(event.dataTransfer?.files?.[0]);
  });

  elements.generateAllButton.addEventListener("click", generateAll);

  elements.pauseButton.addEventListener("click", () => {
    state.stopRequested = true;
    elements.pauseButton.disabled = true;
    setProgress("Stopping after active previews finish...", "Already-running requests will complete.");
  });

  elements.clearSessionButton.addEventListener("click", () => {
    if (state.generating) return;
    state.originalImage = "";
    state.results = {};
    localStorage.removeItem(STORAGE_KEY);
    render();
  });

  elements.closeDialogButton.addEventListener("click", () => {
    elements.compareDialog.close();
  });

  elements.compareDialog.addEventListener("click", (event) => {
    if (event.target === elements.compareDialog) {
      elements.compareDialog.close();
    }
  });
}

async function init() {
  loadSession();
  wireEvents();

  try {
    const [health, looksPayload] = await Promise.all([
      fetch("/api/health").then((response) => response.json()),
      fetch("/api/looks").then((response) => response.json())
    ]);
    setApiStatus(health);
    state.looks = looksPayload.looks || [];
  } catch {
    elements.modelStatus.textContent = "Server offline";
    elements.modelStatus.classList.add("missing");
  }

  render();
}

init();
