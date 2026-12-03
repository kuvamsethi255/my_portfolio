/* ==========================================================================
   Shared Portfolio Data Store (localStorage + Default Seed)
   Populated from Kuvam Sethi's CV (infromation/kuvam cv final.pdf1.pdf)
   ========================================================================== */

window.PortfolioStore = (function () {
  const STORAGE_KEY = "kuvam_portfolio_data_v2";

  const DEFAULT_DATA = {
    profile: {
      brandName: "Kuvam",
      availability: "Available for freelance",
      heroLine1: "I’m Kuvam,",
      heroLine2Plain: "UX/UI &",
      heroLine2Italic: "Graphic Designer.",
      heroSub:
        "Bachelor of Design (Graphics) & Freelance UX/UI Designer based in Punjab, India—crafting brand identities, Figma interfaces, and visual experiences.",
      aboutStatement:
        "I design brand identities and digital interfaces that balance minimal clarity with tactile visual craft.",
      aboutCopy:
        "Currently pursuing a Bachelor of Design (Graphics) at Lovely Professional University, I combine Figma Pro UI/UX workflows with Adobe Creative Suite (Photoshop, Illustrator, After Effects, Lightroom) to take projects from concept to polished delivery.",
      email: "kuvamsethi878@gmail.com",
      instagram: "https://www.instagram.com/",
      linkedin: "https://www.linkedin.com/in/kuvamsethi/",
      behance: "https://www.behance.net/",
    },
    projects: [
      {
        id: "pavix",
        title: "Pavix — Navigation App Concept",
        year: "2025",
        category: "product",
        format: "featured",
        tags: ["UX/UI Design", "Figma", "Brand Identity"],
        image: "assets/project-1.jpg",
        metrics: [
          { value: "Figma", label: "Hi-fi UI & flows" },
          { value: "0 → 1", label: "Brand + App" },
          { value: "2025", label: "LPU Capstone" },
        ],
        challenge:
          "Commuters needed a community-driven navigation experience that makes live mapping and real-time hazard reporting effortless without visual clutter.",
        solution:
          "Designed the complete brand identity, logo, and presentation deck in Adobe Photoshop & Illustrator, paired with low-fidelity wireframes and high-fidelity mobile & web UI mockups in Figma.",
        deliverables:
          "Brand Identity, Logo Design, Wireframes, High-Fidelity Figma UI Mockups, Presentation Deck",
        liveUrl: "",
      },
      {
        id: "innotek",
        title: "INNOTEK — Smart Extension Board",
        year: "2025",
        category: "systems",
        format: "square",
        tags: ["Product Concept", "Minimalism", "Illustrator"],
        image: "assets/project-2.jpg",
        metrics: [
          { value: "Auto", label: "Power-cut concept" },
          { value: "PS + AI", label: "Visual renders" },
          { value: "2025", label: "Product Design" },
        ],
        challenge:
          "Traditional power extension boards look bulky and utilitarian, clashing with modern home and studio desk setups.",
        solution:
          "Conceptualized a sleek, minimal extension board with a balanced switch layout, refined color/material palette, and an integrated smart auto power-cut feature presented via Photoshop and Illustrator.",
        deliverables:
          "Industrial Concept, Layout Structure, Material & Color Direction, Visual Presentation",
        liveUrl: "",
      },
      {
        id: "brand-stationery",
        title: "Freelance Brand Stationery",
        year: "2025",
        category: "brand",
        format: "landscape",
        tags: ["Branding", "Visual Identity", "Photoshop"],
        image: "assets/project-3.jpg",
        metrics: [
          { value: "100%", label: "Client satisfaction" },
          { value: "E2E", label: "Concept to delivery" },
          { value: "2025", label: "Freelance" },
        ],
        challenge:
          "Clients needed cohesive, print-ready brand stationery that translated their identity into tactile everyday touchpoints.",
        solution:
          "Collaborated directly with clients from initial brief to final delivery, crafting customized brand stationery suites in Adobe Photoshop aligned tightly with each brand's visual language.",
        deliverables:
          "Custom Brand Stationery, Print Layouts, Visual Identity Alignment, Client Handoff",
        liveUrl: "",
      },
      {
        id: "photography-lpu",
        title: "Photography & Color Grading",
        year: "2025",
        category: "brand",
        format: "landscape",
        tags: ["Photography", "Lightroom", "Art Direction"],
        image: "assets/project-1.jpg",
        metrics: [
          { value: "3", label: "Visual genres" },
          { value: "LR", label: "Color grading" },
          { value: "2025", label: "LPU Project" },
        ],
        challenge:
          "Capturing cohesive visual narratives across nature, dynamic street scenes, and detailed product photography.",
        solution:
          "Executed a multi-genre photography and videography series, applying advanced lighting refinement, composition, and color grading in Adobe Lightroom for editorial-grade presentation.",
        deliverables:
          "Nature, Street & Product Photography, Lighting Direction, Adobe Lightroom Color Grading",
        liveUrl: "",
      },
    ],
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        profile: { ...DEFAULT_DATA.profile, ...(parsed.profile || {}) },
        projects: Array.isArray(parsed.projects) ? parsed.projects : clone(DEFAULT_DATA.projects),
      };
    } catch {
      return clone(DEFAULT_DATA);
    }
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return clone(DEFAULT_DATA);
  }

  return { load, save, reset, DEFAULT_DATA };
})();
