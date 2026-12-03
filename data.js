/* ==========================================================================
   Shared Portfolio Data Store (localStorage + Default Seed)
   Includes real assets from assets/assits/ and CV details
   ========================================================================== */

window.PortfolioStore = (function () {
  const STORAGE_KEY = "kuvam_portfolio_data_v3";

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
        title: "Pavix — Navigation & Civic App",
        year: "2025",
        category: "product",
        format: "featured",
        tags: ["UX/UI Design", "Figma", "Mobile App"],
        image: "assets/assits/ui ux Pavix/pavix.png",
        gallery: [],
        isLogo: false,
        metrics: [
          { value: "5+", label: "Core mobile screens" },
          { value: "Figma", label: "Hi-fi UI & flows" },
          { value: "0 → 1", label: "Brand + Product" },
        ],
        challenge:
          "Urban commuters needed a community-driven navigation experience for live route updates, waterlogging/hazard photo reporting, and civic cause donations without cluttered menus.",
        solution:
          "Designed the complete brand identity, logo, and presentation deck in Adobe Photoshop & Illustrator alongside clean high-contrast mobile screens in Figma covering route search, live updates, one-tap photo reporting with instant confirmation, and cause donations.",
        deliverables:
          "Brand Identity, Logo Design, Wireframes, High-Fidelity Mobile UI Mockups, Presentation Deck",
        liveUrl: "",
      },
      {
        id: "koko-crack",
        title: "KOKO crack — Chocolate Brand & Packaging",
        year: "2025",
        category: "brand",
        format: "square",
        tags: ["Packaging", "Brand Identity", "Illustrator"],
        image:
          "assets/assits/branding chocolate brand  KOKO crack/b7927f13-88c1-456d-bee9-5c1b498f77ec.png",
        gallery: [
          "assets/assits/branding chocolate brand  KOKO crack/Asset 69.png",
        ],
        isLogo: false,
        metrics: [
          { value: "3", label: "Flavor variants" },
          { value: "PS + AI", label: "Packaging & logo" },
          { value: "2025", label: "Brand Identity" },
        ],
        challenge:
          "Create a distinctive artisanal chocolate brand identity and packaging system capable of standing out across Intense Dark 70% Cocoa, Pistachio, and Creamy White Chocolate bars.",
        solution:
          "Crafted a custom serif-and-script KOKO crack wordmark integrated with illustrated cocoa pods, paired with a botanical cocoa pattern system and social campaign visuals built around 'The Illusion of Taste'.",
        deliverables:
          "Custom Wordmark & Logo, Packaging Wrapper System, Botanical Pattern, Social Campaign Visuals",
        liveUrl: "",
      },
      {
        id: "rapido-rebrand",
        title: "Rapido — Visual Identity Rebrand",
        year: "2025",
        category: "brand",
        format: "landscape",
        tags: ["Rebranding", "Typography", "Logo Design"],
        image: "assets/assits/re branding rapido/Asset 2@2x.png",
        gallery: [],
        isLogo: true,
        metrics: [
          { value: "Motion", label: "Speed-line motif" },
          { value: "Vector", label: "Scalable mark" },
          { value: "2025", label: "Concept Rebrand" },
        ],
        challenge:
          "Modernize the Rapido mobility wordmark so it communicates speed, urban energy, and instant legibility across helmets, app icons, and outdoor signage.",
        solution:
          "Engineered a sharp forward-slanted geometric wordmark accented by kinetic yellow speed trails on the 'R' and an angled road-cone counter inside the 'A'—preserving brand recall while elevating typographic precision.",
        deliverables:
          "Wordmark Redesign, Kinetic Brand Accents, Vector Brand Guidelines",
        liveUrl: "",
      },
      {
        id: "innotek",
        title: "INNOTEK — Smart Extension Board",
        year: "2025",
        category: "systems",
        format: "square",
        tags: ["Product Concept", "Minimalism", "Photoshop"],
        image: "assets/project-2.jpg",
        gallery: [],
        isLogo: false,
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
        gallery: [],
        isLogo: false,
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
