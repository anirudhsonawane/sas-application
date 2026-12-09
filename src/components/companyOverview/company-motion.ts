import gsap from "gsap";

/* =========================================
   COMPANY OVERVIEW
   STAGGERED EDITORIAL REVEAL
========================================= */

export const COMPANY_MOTION = {
  forwardDuration: 2.6,
  reverseDuration: 2.6,

  ease: "none",

  canvas: {
    start: 0,
    end: 0.72,
    ease: "power3.inOut",
  },

  sidebar: {
    start: 0.2,
    end: 0.78,
    ease: "power3.out",
  },

  intro: {
    start: 0.24,
    end: 0.8,
    ease: "power3.out",
  },

  cards: {
    start: 0.3,
    duration: 0.5,
    stagger: 0.07,
    ease: "power3.out",
  },

  counter: {
    start: 0.44,
    end: 0.98,
    ease: "power2.out",
  },
};

/* =========================================
   UTILITIES
========================================= */

const clamp = (n: number) => Math.max(0, Math.min(1, n));

function phase(value: number, start: number, end: number, ease: string) {
  return gsap.parseEase(ease)(
    clamp((value - start) / Math.max(0.00001, end - start)),
  );
}

/* =========================================
   INITIALIZE COMPANY OVERVIEW MOTION
========================================= */

export function initializeCompanyMotion(section: HTMLElement) {
  const cards = Array.from(
    section.querySelectorAll<HTMLElement>(".company-overview-card"),
  );

  const counters = Array.from(
    section.querySelectorAll<HTMLElement>("[data-stat-count]"),
  ).map((element) => ({
    element,

    target: Number(element.dataset.statCount),

    original: element.textContent ?? "",
  }));

  /* SAVE ORIGINAL CSS PROPERTIES */

  const rootProperties = ["--stats-sidebar", "--stats-intro"];

  const original = rootProperties.map((name) => ({
    name,

    value: section.style.getPropertyValue(name),

    priority: section.style.getPropertyPriority(name),
  }));

  const cardOriginal = cards.map((card) => ({
    value: card.style.getPropertyValue("--stats-card"),

    priority: card.style.getPropertyPriority("--stats-card"),
  }));

  let destroyed = false;

  /* =====================================
     SCROLL-BASED RENDERER

     0 = About Us
     1 = Company Overview
  ===================================== */

  function render(value: number) {
    if (destroyed) {
      return "none";
    }

    const p = clamp(value);

    const { canvas, sidebar, intro, cards: config, counter } = COMPANY_MOTION;

    /* FULL-SCREEN CANVAS REVEAL */

    const opening = phase(p, canvas.start, canvas.end, canvas.ease);

    /* LEFT SIDEBAR */

    section.style.setProperty(
      "--stats-sidebar",
      String(phase(p, sidebar.start, sidebar.end, sidebar.ease)),
    );

    /* INTRODUCTORY PARAGRAPH */

    section.style.setProperty(
      "--stats-intro",
      String(phase(p, intro.start, intro.end, intro.ease)),
    );

    /* STAGGERED STATISTICS CARDS */

    cards.forEach((card, index) => {
      const start = config.start + index * config.stagger;

      card.style.setProperty(
        "--stats-card",
        String(phase(p, start, start + config.duration, config.ease)),
      );
    });

    /* NUMERICAL COUNT-UP */

    counters.forEach(({ element, target }) => {
      if (Number.isFinite(target)) {
        const next = String(
          Math.round(
            target * phase(p, counter.start, counter.end, counter.ease),
          ),
        );

        if (element.textContent !== next) {
          element.textContent = next;
        }
      }
    });

    /* VERTICAL REVEAL MASK */

    return p >= 1 || opening >= 0.99999
      ? "none"
      : `inset(${((1 - opening) * 100).toFixed(4)}% 0 0 0)`;
  }

  /* =====================================
     COMPLETE CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;

    original.forEach(({ name, value, priority }) => {
      if (value) {
        section.style.setProperty(name, value, priority);
      } else {
        section.style.removeProperty(name);
      }
    });

    cards.forEach((card, index) => {
      const { value, priority } = cardOriginal[index];

      if (value) {
        card.style.setProperty("--stats-card", value, priority);
      } else {
        card.style.removeProperty("--stats-card");
      }
    });

    counters.forEach(({ element, original }) => {
      element.textContent = original;
    });
  }

  render(0);

  return {
    render,
    destroy,
  };
}
