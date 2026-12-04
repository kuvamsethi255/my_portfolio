/* ==========================================================================
   Kuvam Sethi — Editorial Studio Portfolio Engine
   Reads from PortfolioStore (data.js) + Drives Scroll & Mouse Animations
   ========================================================================== */

(function () {
  const storeData = window.PortfolioStore ? window.PortfolioStore.load() : { profile: {}, projects: [] };
  const { profile, projects } = storeData;

  const scrollProgressEl = document.getElementById("scrollProgress");
  const localTimeEl = document.getElementById("localTime");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("main-navigation");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectsContainer = document.getElementById("projectsContainer");
  const projectCountLabel = document.getElementById("projectCountLabel");

  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerClose = document.getElementById("drawerClose");
  const drawerMeta = document.getElementById("drawerMeta");
  const drawerContent = document.getElementById("drawerContent");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const toast = document.getElementById("toast");

  const heroSection = document.querySelector(".hero");
  const heroCopy = document.getElementById("heroCopy");
  const heroObject = document.getElementById("heroObject");
  const storyChapters = document.querySelectorAll(".story-chapter");
  const chapterDots = document.querySelectorAll("#chapterDots span");
  const scrollCue = document.getElementById("scrollCue");
  const cursorFollower = document.getElementById("cursorFollower");
  const cursorLabel = document.getElementById("cursorLabel");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Hydrate Profile Copy from PortfolioStore */
  function hydrateProfile() {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };
    const setHref = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.href = val;
    };

    setText("brandName", profile.brandName);
    setText("availabilityText", profile.availability);
    setText("heroLine1", profile.heroLine1);
    setText("heroLine2Plain", profile.heroLine2Plain);
    setText("heroLine2Italic", profile.heroLine2Italic);
    setText("heroSub", profile.heroSub);
    setText("aboutStatement", profile.aboutStatement);
    setText("aboutCopy", profile.aboutCopy);

    if (profile.email) {
      setHref("contactMailBtn", `mailto:${profile.email}`);
      if (copyEmailBtn) {
        copyEmailBtn.dataset.email = profile.email;
        copyEmailBtn.textContent = `Copy ${profile.email}`;
      }
    }

    setHref("railInstagram", profile.instagram);
    setHref("footerInstagram", profile.instagram);
    setHref("railLinkedin", profile.linkedin);
    setHref("footerLinkedin", profile.linkedin);
    setHref("railBehance", profile.behance);
    setHref("footerBehance", profile.behance);
  }
  hydrateProfile();

  /* 2. Render Projects in Asymmetric 12-Column Grid */
  function createMaskHTML() {
    let html = '<div class="image-mask" aria-hidden="true">';
    for (let i = 0; i < 16; i++) {
      html += `<span style="--mask-delay:${i * 22}ms"></span>`;
    }
    html += "</div>";
    return html;
  }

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

  function safeExternalUrl(url) {
    if (!url || typeof url !== "string") return "";
    return /^https?:\/\//i.test(url.trim()) ? url.trim() : "";
  }

  function renderProjectCard(project, colSpec, aspect) {
    const tagsHtml = (project.tags || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("");
    const logoClass = project.isLogo ? " is-logo" : "";
    const titleSafe = escapeHtml(project.title);
    const yearSafe = escapeHtml(project.year);
    const catSafe = escapeHtml(project.category);
    const idSafe = escapeHtml(project.id);
    return `
      <div class="media-format-cell" style="--media-column: ${colSpec}">
        <article class="project-card" data-category="${catSafe}" data-project="${idSafe}" data-cursor="View" tabindex="0" role="button" aria-label="View ${titleSafe} case study">
          <div class="project-image${logoClass}" data-reveal="true" style="aspect-ratio: ${aspect}">
            <img src="${escapeHtml(safeImgSrc(project.image))}" alt="${titleSafe}" loading="lazy" />
            ${createMaskHTML()}
            <span class="image-action" aria-hidden="true">
              <span class="image-action-arrow">↗</span>
              <span class="image-action-label">View</span>
            </span>
            <ul class="project-tags">${tagsHtml}</ul>
          </div>
          <div class="project-meta">
            <h3>${titleSafe} <span class="arrow-glyph" aria-hidden="true">↗</span></h3>
            <time class="project-year" datetime="${yearSafe}">${yearSafe}</time>
          </div>
        </article>
      </div>
    `;
  }

  function renderProjects(filter = "all") {
    if (!projectsContainer) return;
    const list =
      filter === "all" ? projects : projects.filter((p) => p.category === filter);

    if (projectCountLabel) {
      const countStr = String(list.length).padStart(2, "0");
      projectCountLabel.textContent =
        list.length > 0 ? `Selected projects / 01 to ${countStr}` : "Selected projects / 00";
    }

    if (list.length === 0) {
      projectsContainer.innerHTML = `<p class="mono" style="padding: 40px 0;">No projects in this category yet.</p>`;
      return;
    }

    let html = "";
    let i = 0;
    while (i < list.length) {
      const current = list[i];
      if (current.format === "featured") {
        html += `<div class="media-format-row" data-large="true">${renderProjectCard(current, "3 / span 8", "16 / 9")}</div>`;
        i += 1;
      } else {
        const next = list[i + 1];
        if (next && next.format !== "featured") {
          const aspect1 = current.format === "square" ? "1 / 1" : "16 / 9";
          const aspect2 = next.format === "square" ? "1 / 1" : "16 / 9";
          html += `
            <div class="media-format-row" data-large="false">
              ${renderProjectCard(current, "1 / span 4", aspect1)}
              ${renderProjectCard(next, "6 / span 6", aspect2)}
            </div>
          `;
          i += 2;
        } else {
          const aspect1 = current.format === "square" ? "1 / 1" : "16 / 9";
          html += `<div class="media-format-row" data-large="false">${renderProjectCard(current, "1 / span 6", aspect1)}</div>`;
          i += 1;
        }
      }
    }

    projectsContainer.innerHTML = html;
    bindProjectEvents();
    observeReveals();
    bindCursorHover();
  }

  /* 3. RollText Letter-by-Letter Hover Effect */
  document.querySelectorAll(".roll-link").forEach((el) => {
    const text = el.textContent.trim();
    if (!text) return;

    const letters = Array.from(text)
      .map(
        (ch, i) =>
          `<span class="roll-letter" style="--roll-delay:${i * 18}ms">${ch === " " ? "&nbsp;" : ch}</span>`
      )
      .join("");

    el.innerHTML = `
      <span class="roll-text">
        <span class="roll-label">${text}</span>
        <span class="roll-track" aria-hidden="true">${letters}</span>
      </span>
    `;
  });

  /* 4. Smooth Mouse Spotlight + 3D Sculpture Tilt + Custom Cursor Follower */
  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.4;
  let currentX = targetX;
  let currentY = targetY;
  let scrollProgress = 0;

  function bindCursorHover() {
    if (prefersReducedMotion || !cursorFollower) return;
    document.querySelectorAll("a, button, [data-cursor]").forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = "1";
      el.addEventListener("pointerenter", () => {
        const label = el.getAttribute("data-cursor");
        if (label) {
          cursorLabel.textContent = label;
          cursorFollower.classList.add("has-label");
        } else {
          cursorFollower.classList.add("is-hovering");
        }
      });
      el.addEventListener("pointerleave", () => {
        cursorLabel.textContent = "";
        cursorFollower.classList.remove("has-label", "is-hovering");
      });
    });
  }

  if (!prefersReducedMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse") return;
        targetX = e.clientX;
        targetY = e.clientY;
      },
      { passive: true }
    );

    function animateMotion() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      document.documentElement.style.setProperty("--mx", `${currentX.toFixed(1)}px`);
      document.documentElement.style.setProperty("--my", `${currentY.toFixed(1)}px`);

      if (cursorFollower) {
        cursorFollower.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }

      if (heroObject) {
        const nx = (currentX / window.innerWidth - 0.5) * 2;
        const ny = (currentY / window.innerHeight - 0.5) * 2;
        const rotY = nx * 18 + scrollProgress * 180;
        const rotX = -ny * 14 + scrollProgress * 30;
        heroObject.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      requestAnimationFrame(animateMotion);
    }
    requestAnimationFrame(animateMotion);
  }

  /* 5. Scroll Progress + Scroll-Driven Hero Storytelling */
  function updateScroll() {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgressEl && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100));
      scrollProgressEl.style.width = `${pct.toFixed(2)}%`;
    }

    if (!heroSection || window.innerWidth <= 768 || prefersReducedMotion) {
      if (heroCopy) {
        heroCopy.style.opacity = "";
        heroCopy.style.transform = "";
        heroCopy.style.pointerEvents = "";
      }
      return;
    }

    const rect = heroSection.getBoundingClientRect();
    const totalScrollable = heroSection.offsetHeight - window.innerHeight;
    if (totalScrollable <= 0) return;

    const scrolled = Math.min(Math.max(-rect.top, 0), totalScrollable);
    scrollProgress = scrolled / totalScrollable;

    if (heroCopy) {
      const introFade = Math.max(0, 1 - scrollProgress / 0.22);
      const introY = -scrollProgress * 90;
      heroCopy.style.opacity = introFade.toFixed(3);
      heroCopy.style.transform = `translate3d(0, ${introY.toFixed(1)}px, 0)`;
      heroCopy.style.pointerEvents = introFade < 0.1 ? "none" : "auto";
    }

    let activeIndex = -1;
    if (scrollProgress >= 0.2) {
      const chapterRange = (scrollProgress - 0.2) / 0.8;
      activeIndex = Math.min(3, Math.floor(chapterRange * 4));
    }

    storyChapters.forEach((chapter, idx) => {
      chapter.classList.toggle("is-active", idx === activeIndex);
    });

    chapterDots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === activeIndex);
    });

    if (scrollCue) {
      scrollCue.textContent =
        activeIndex >= 0 ? `0${activeIndex + 1} / 04 · Scroll ↓` : "Scroll ↓";
    }
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll, { passive: true });
  updateScroll();

  /* 6. Mobile Navigation & Clock */
  function setMobileMenu(open) {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  menuToggle?.addEventListener("click", () => {
    setMobileMenu(!mainNav.classList.contains("open"));
  });

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMobileMenu(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mainNav?.classList.contains("open")) {
      setMobileMenu(false);
    }
  });

  function updateClock() {
    if (!localTimeEl) return;
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date());
    localTimeEl.textContent = `India · ${formatted.toUpperCase()} IST`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* 7. Filter Buttons */
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      renderProjects(btn.dataset.filter);
    });
  });

  /* 8. Case Study Drawer */
  function openDrawer(projectId) {
    const data = projects.find((p) => p.id === projectId);
    if (!data || !drawerBackdrop || !drawerContent) return;

    const catLabel =
      data.category === "product"
        ? "UX/UI Design"
        : data.category === "systems"
        ? "Design Systems"
        : "Art Direction";

    drawerMeta.textContent = `${catLabel} · ${data.year}`;
    const titleSafe = escapeHtml(data.title);
    const liveSafe = safeExternalUrl(data.liveUrl);
    const galleryHtml = (data.gallery || []).length
      ? `<div class="drawer-block"><h4>Additional Visuals</h4><div class="drawer-gallery">${data.gallery
          .map((g) => `<img src="${escapeHtml(safeImgSrc(g))}" alt="${titleSafe} asset" loading="lazy" />`)
          .join("")}</div></div>`
      : "";

    drawerContent.innerHTML = `
      <img class="drawer-cover${data.isLogo ? " is-logo" : ""}" src="${escapeHtml(safeImgSrc(data.image))}" alt="${titleSafe}" />
      <h3 class="drawer-title" id="drawerTitle">${titleSafe}</h3>
      <div class="drawer-metrics">
        ${(data.metrics || [])
          .map(
            (m) => `
          <div class="metric-card">
            <span class="metric-value">${escapeHtml(m.value)}</span>
            <span class="metric-label">${escapeHtml(m.label)}</span>
          </div>`
          )
          .join("")}
      </div>
      <div class="drawer-block">
        <h4>The Challenge</h4>
        <p>${escapeHtml(data.challenge) || "—"}</p>
      </div>
      <div class="drawer-block">
        <h4>Approach &amp; Solution</h4>
        <p>${escapeHtml(data.solution) || "—"}</p>
      </div>
      <div class="drawer-block">
        <h4>Deliverables</h4>
        <p>${escapeHtml(data.deliverables) || "—"}</p>
      </div>
      ${galleryHtml}
      ${
        liveSafe
          ? `<a class="button button-blue" href="${escapeHtml(liveSafe)}" target="_blank" rel="noopener noreferrer">Visit Live Project ↗</a>`
          : ""
      }
    `;

    drawerBackdrop.classList.add("open");
    drawerBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    drawerClose?.focus();
  }

  function closeDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.classList.remove("open");
    drawerBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function bindProjectEvents() {
    document.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", () => openDrawer(card.dataset.project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDrawer(card.dataset.project);
        }
      });
    });
  }

  drawerClose?.addEventListener("click", closeDrawer);
  drawerBackdrop?.addEventListener("click", (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawerBackdrop?.classList.contains("open")) {
      closeDrawer();
    }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
      window.location.href = "admin.html";
    }
  });

  /* 9. Copy Email + Toast */
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email || "hello@kuvamsethi.com";
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  /* 10. Scroll Reveal Observer */
  function observeReveals() {
    const reveals = document.querySelectorAll('[data-reveal="true"]');
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: "0px 0px -16px 0px" }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }
  }

  renderProjects("all");
  observeReveals();
  bindCursorHover();
})();
