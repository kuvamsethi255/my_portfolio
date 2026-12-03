/* ==========================================================================
   Kuvam Sethi — Studio Admin Logic
   Manages Projects & Profile in localStorage + Exports data.js
   ========================================================================== */

(function () {
  let state = window.PortfolioStore.load();
  let selectedId = state.projects[0]?.id || null;

  const projectListEl = document.getElementById("projectList");
  const projectForm = document.getElementById("projectForm");
  const profileForm = document.getElementById("profileForm");
  const newProjectBtn = document.getElementById("newProjectBtn");
  const exportBtn = document.getElementById("exportBtn");
  const resetBtn = document.getElementById("resetBtn");
  const toastEl = document.getElementById("adminToast");

  const editorModeLabel = document.getElementById("editorModeLabel");
  const editorHeading = document.getElementById("editorHeading");
  const projId = document.getElementById("projId");
  const projTitle = document.getElementById("projTitle");
  const projYear = document.getElementById("projYear");
  const projCategory = document.getElementById("projCategory");
  const projFormat = document.getElementById("projFormat");
  const projTags = document.getElementById("projTags");
  const projImage = document.getElementById("projImage");
  const projImageFile = document.getElementById("projImageFile");
  const projPreview = document.getElementById("projPreview");
  const m1Val = document.getElementById("m1Val");
  const m1Lbl = document.getElementById("m1Lbl");
  const m2Val = document.getElementById("m2Val");
  const m2Lbl = document.getElementById("m2Lbl");
  const m3Val = document.getElementById("m3Val");
  const m3Lbl = document.getElementById("m3Lbl");
  const projChallenge = document.getElementById("projChallenge");
  const projSolution = document.getElementById("projSolution");
  const projDeliverables = document.getElementById("projDeliverables");
  const projLiveUrl = document.getElementById("projLiveUrl");

  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
  }

  /* 1. Tab Switching */
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      document.querySelectorAll(".tab-panel").forEach((panel) => {
        panel.classList.toggle("active", panel.id === btn.dataset.tab);
      });
    });
  });

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeImgSrc(src) {
    if (!src || typeof src !== "string") return "assets/project-1.jpg";
    const trimmed = src.trim();
    if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return trimmed;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-zA-Z0-9_.\-/ %@]+$/.test(trimmed) && !trimmed.includes("..")) return encodeURI(trimmed);
    return "assets/project-1.jpg";
  }

  /* 2. Render Project List */
  function renderList() {
    if (!state.projects.length) {
      projectListEl.innerHTML = `<p class="mono">No projects yet. Click "+ Add Project" to create one.</p>`;
      return;
    }

    projectListEl.innerHTML = state.projects
      .map(
        (p, idx) => `
      <div class="project-item ${p.id === selectedId ? "selected" : ""}" data-id="${escapeHtml(p.id)}">
        <img src="${escapeHtml(safeImgSrc(p.image))}" alt="${escapeHtml(p.title)}" />
        <div class="project-item-info">
          <h3>${escapeHtml(p.title)}</h3>
          <span class="mono">${escapeHtml(p.year)} · ${escapeHtml(p.format)} · ${escapeHtml(p.category)}</span>
        </div>
        <div class="project-item-controls">
          <button type="button" class="icon-btn move-up" data-idx="${idx}" title="Move up" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="icon-btn move-down" data-idx="${idx}" title="Move down" ${idx === state.projects.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="icon-btn delete" data-id="${escapeHtml(p.id)}" title="Delete project">✕</button>
        </div>
      </div>`
      )
      .join("");

    projectListEl.querySelectorAll(".project-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        loadProjectIntoForm(item.dataset.id);
      });
    });

    projectListEl.querySelectorAll(".move-up").forEach((btn) => {
      btn.addEventListener("click", () => moveProject(Number(btn.dataset.idx), -1));
    });

    projectListEl.querySelectorAll(".move-down").forEach((btn) => {
      btn.addEventListener("click", () => moveProject(Number(btn.dataset.idx), 1));
    });

    projectListEl.querySelectorAll(".delete").forEach((btn) => {
      btn.addEventListener("click", () => deleteProject(btn.dataset.id));
    });
  }

  function moveProject(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= state.projects.length) return;
    const [moved] = state.projects.splice(idx, 1);
    state.projects.splice(target, 0, moved);
    window.PortfolioStore.save(state);
    renderList();
    showToast("Order updated");
  }

  function deleteProject(id) {
    if (!confirm("Delete this project from your portfolio?")) return;
    state.projects = state.projects.filter((p) => p.id !== id);
    window.PortfolioStore.save(state);
    if (selectedId === id) {
      selectedId = state.projects[0]?.id || null;
      if (selectedId) loadProjectIntoForm(selectedId);
      else clearFormForNew();
    }
    renderList();
    showToast("Project deleted");
  }

  /* 3. Form Population */
  function loadProjectIntoForm(id) {
    const p = state.projects.find((item) => item.id === id);
    if (!p) return;
    selectedId = id;
    editorModeLabel.textContent = "Edit Project";
    editorHeading.textContent = p.title;

    projId.value = p.id;
    projTitle.value = p.title;
    projYear.value = p.year;
    projCategory.value = p.category;
    projFormat.value = p.format || "landscape";
    projTags.value = (p.tags || []).join(", ");
    projImage.value = p.image;
    projPreview.src = p.image;

    const m = p.metrics || [];
    m1Val.value = m[0]?.value || "";
    m1Lbl.value = m[0]?.label || "";
    m2Val.value = m[1]?.value || "";
    m2Lbl.value = m[1]?.label || "";
    m3Val.value = m[2]?.value || "";
    m3Lbl.value = m[2]?.label || "";

    projChallenge.value = p.challenge || "";
    projSolution.value = p.solution || "";
    projDeliverables.value = p.deliverables || "";
    projLiveUrl.value = p.liveUrl || "";
    renderList();
  }

  function clearFormForNew() {
    selectedId = null;
    editorModeLabel.textContent = "New Project";
    editorHeading.textContent = "Create New Case Study";
    projectForm.reset();
    projId.value = "";
    projYear.value = String(new Date().getFullYear());
    projImage.value = "assets/project-1.jpg";
    projPreview.src = "assets/project-1.jpg";
    renderList();
  }

  newProjectBtn.addEventListener("click", clearFormForNew);

  /* Live Preview & Compressed Image Upload */
  projImage.addEventListener("input", () => {
    if (projImage.value.trim()) projPreview.src = safeImgSrc(projImage.value.trim());
  });

  projImageFile.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      showToast("Please select a valid image under 10 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1200;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        projImage.value = dataUrl;
        projPreview.src = dataUrl;
        showToast("Image loaded & compressed");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  /* Save Project */
  projectForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const isNew = !projId.value;
    const id =
      projId.value ||
      `${projTitle.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

    const existing = state.projects.find((p) => p.id === id);
    const projectData = {
      id,
      title: projTitle.value.trim(),
      year: projYear.value.trim(),
      category: projCategory.value,
      format: projFormat.value,
      tags: projTags.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      image: projImage.value.trim() || "assets/project-1.jpg",
      gallery: existing?.gallery || [],
      isLogo: existing?.isLogo || false,
      metrics: [
        { value: m1Val.value.trim(), label: m1Lbl.value.trim() },
        { value: m2Val.value.trim(), label: m2Lbl.value.trim() },
        { value: m3Val.value.trim(), label: m3Lbl.value.trim() },
      ].filter((m) => m.value || m.label),
      challenge: projChallenge.value.trim(),
      solution: projSolution.value.trim(),
      deliverables: projDeliverables.value.trim(),
      liveUrl: projLiveUrl.value.trim(),
    };

    if (isNew) {
      state.projects.unshift(projectData);
    } else {
      const idx = state.projects.findIndex((p) => p.id === id);
      if (idx >= 0) state.projects[idx] = projectData;
    }

    try {
      window.PortfolioStore.save(state);
      selectedId = id;
      loadProjectIntoForm(id);
      showToast(isNew ? "Project added!" : "Project saved!");
    } catch {
      showToast("Storage full — try using a smaller image or path.");
    }
  });

  /* 4. Profile Form */
  function loadProfileForm() {
    const p = state.profile;
    document.getElementById("profBrand").value = p.brandName || "";
    document.getElementById("profAvailability").value = p.availability || "";
    document.getElementById("profHero1").value = p.heroLine1 || "";
    document.getElementById("profHero2Plain").value = p.heroLine2Plain || "";
    document.getElementById("profHero2Italic").value = p.heroLine2Italic || "";
    document.getElementById("profHeroSub").value = p.heroSub || "";
    document.getElementById("profAboutStatement").value = p.aboutStatement || "";
    document.getElementById("profAboutCopy").value = p.aboutCopy || "";
    document.getElementById("profEmail").value = p.email || "";
    document.getElementById("profInstagram").value = p.instagram || "";
    document.getElementById("profLinkedin").value = p.linkedin || "";
    document.getElementById("profBehance").value = p.behance || "";
  }

  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.profile = {
      brandName: document.getElementById("profBrand").value.trim(),
      availability: document.getElementById("profAvailability").value.trim(),
      heroLine1: document.getElementById("profHero1").value.trim(),
      heroLine2Plain: document.getElementById("profHero2Plain").value.trim(),
      heroLine2Italic: document.getElementById("profHero2Italic").value.trim(),
      heroSub: document.getElementById("profHeroSub").value.trim(),
      aboutStatement: document.getElementById("profAboutStatement").value.trim(),
      aboutCopy: document.getElementById("profAboutCopy").value.trim(),
      email: document.getElementById("profEmail").value.trim(),
      instagram: document.getElementById("profInstagram").value.trim(),
      linkedin: document.getElementById("profLinkedin").value.trim(),
      behance: document.getElementById("profBehance").value.trim(),
    };
    window.PortfolioStore.save(state);
    showToast("Profile settings saved!");
  });

  /* 5. Export data.js & Reset */
  exportBtn.addEventListener("click", () => {
    const content = `window.PortfolioStore = (function () {\n  const STORAGE_KEY = "kuvam_portfolio_data_v3";\n  const DEFAULT_DATA = ${JSON.stringify(
      state,
      null,
      2
    )};\n  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }\n  function load() {\n    try {\n      const raw = localStorage.getItem(STORAGE_KEY);\n      if (!raw) return clone(DEFAULT_DATA);\n      const parsed = JSON.parse(raw);\n      return { profile: { ...DEFAULT_DATA.profile, ...(parsed.profile || {}) }, projects: Array.isArray(parsed.projects) ? parsed.projects : clone(DEFAULT_DATA.projects) };\n    } catch { return clone(DEFAULT_DATA); }\n  }\n  function save(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }\n  function reset() { localStorage.removeItem(STORAGE_KEY); return clone(DEFAULT_DATA); }\n  return { load, save, reset, DEFAULT_DATA };\n})();\n`;

    const blob = new Blob([content], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported data.js — replace your file before deploying!");
  });

  resetBtn.addEventListener("click", () => {
    if (!confirm("Reset all projects and profile copy back to defaults?")) return;
    state = window.PortfolioStore.reset();
    selectedId = state.projects[0]?.id || null;
    if (selectedId) loadProjectIntoForm(selectedId);
    loadProfileForm();
    renderList();
    showToast("Reset to defaults");
  });

  /* Init */
  if (selectedId) loadProjectIntoForm(selectedId);
  loadProfileForm();
  renderList();
})();
