import gsap from "gsap";

/* =========================================
   ABOUT US 02 — KINETIC MANIFESTO REVEAL
========================================= */

export const ABOUT_CONTENT_MOTION = {
  forwardDuration: 1.7,
  reverseDuration: 1.7,

  ease: "none",

  heading: {
    start: 0,
    end: 0.78,

    desktopScale: 0.6,
    mobileScale: 0.72,

    desktopTop: 0.13,
    mobileTop: 0.13,

    ease: "power3.inOut",
  },

  intro: {
    start: 0,
    end: 0.4,

    distance: 95,

    ease: "power2.inOut",
  },

  canvas: {
    start: 0.08,
    end: 0.72,

    ease: "power2.inOut",
  },

  manifesto: {
    start: 0.28,
    duration: 0.43,
    stagger: 0.065,

    horizontalDistance: 75,
    verticalDistance: 35,

    ease: "power3.out",
  },

  divider: {
    start: 0.42,
    end: 0.88,

    ease: "power3.inOut",
  },

  copy: {
    start: 0.52,
    end: 1,

    distance: 35,

    ease: "power3.out",
  },
};

/* =========================================
   UTILITIES
========================================= */

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function phase(progress: number, start: number, end: number, ease: string) {
  return gsap.parseEase(ease)(
    clamp((progress - start) / Math.max(0.00001, end - start)),
  );
}

/* =========================================
   INITIALIZE CONTENT TRANSITION
========================================= */

export function initializeAboutContentMotion(
  stage: HTMLElement,
  heading: HTMLElement,
) {
  const config = ABOUT_CONTENT_MOTION;

  const expansion = stage.querySelector<HTMLElement>(".about-expansion");

  const intro = stage.querySelector<HTMLElement>(".about-intro");

  const lines = Array.from(
    stage.querySelectorAll<HTMLElement>(".about-expansion-line"),
  );

  const originalExpansionAria = expansion?.getAttribute("aria-hidden");

  const originalIntroAria = intro?.getAttribute("aria-hidden");

  /* =====================================
     INLINE CSS PROPERTY MANAGEMENT
  ===================================== */

  const originals = new Map<
    HTMLElement,
    Map<
      string,
      {
        value: string;
        priority: string;
      }
    >
  >();

  let destroyed = false;

  function set(element: HTMLElement, property: string, value: string) {
    let properties = originals.get(element);

    if (!properties) {
      properties = new Map();

      originals.set(element, properties);
    }

    if (!properties.has(property)) {
      properties.set(property, {
        value: element.style.getPropertyValue(property),

        priority: element.style.getPropertyPriority(property),
      });
    }

    if (element.style.getPropertyValue(property) !== value) {
      element.style.setProperty(property, value);
    }
  }

  function setAria(element: HTMLElement | null, hidden: boolean) {
    if (!element) return;

    const value = String(hidden);

    if (element.getAttribute("aria-hidden") !== value) {
      element.setAttribute("aria-hidden", value);
    }
  }

  /* =====================================
     SCROLL PROGRESS RENDERER

     0 = About Us 01
     1 = About Us 02
  ===================================== */

  function render(value: number) {
    if (destroyed) return;

    const progress = clamp(value);

    /* ===================================
       01 — SHARED HEADING MOVEMENT
    =================================== */

    const travel = phase(
      progress,
      config.heading.start,
      config.heading.end,
      config.heading.ease,
    );

    const width = stage.clientWidth;
    const height = stage.clientHeight;

    const mobile = width <= 600;

    const originalWidth = heading.offsetWidth;

    const finalScale = mobile
      ? config.heading.mobileScale
      : config.heading.desktopScale;

    const scale = 1 + (finalScale - 1) * travel;

    const targetX = (width - originalWidth * finalScale) / 2;

    const targetY =
      height * (mobile ? config.heading.mobileTop : config.heading.desktopTop);

    const x = (targetX - heading.offsetLeft) * travel;

    const y = (targetY - heading.offsetTop) * travel;

    set(stage, "--expansion-heading-x", `${x.toFixed(3)}px`);

    set(stage, "--expansion-heading-y", `${y.toFixed(3)}px`);

    set(stage, "--expansion-heading-scale", String(scale));

    /* White -> Navy */

    const color = gsap.utils.interpolate("#ffffff", "#071a3d", travel);

    set(stage, "--expansion-heading-color", color);

    /* ===================================
       02 — ORIGINAL CONTENT RETRACTION
    =================================== */

    const outgoing = phase(
      progress,
      config.intro.start,
      config.intro.end,
      config.intro.ease,
    );

    set(stage, "--expansion-intro-opacity", String(1 - outgoing));

    set(stage, "--expansion-intro-y", `${-outgoing * config.intro.distance}px`);

    set(stage, "--expansion-intro-mask", `${outgoing * 100}%`);

    /* ===================================
       03 — OFF-WHITE CANVAS
    =================================== */

    const paper = phase(
      progress,
      config.canvas.start,
      config.canvas.end,
      config.canvas.ease,
    );

    set(stage, "--expansion-paper-opacity", String(paper));

    /* ===================================
       04 — MANIFESTO VISIBILITY
    =================================== */

    const detail = phase(progress, 0.24, 0.48, "power2.out");

    set(stage, "--expansion-detail-opacity", String(detail));

    /* ===================================
       05 — STAGGERED TYPOGRAPHY
    =================================== */

    lines.forEach((line, index) => {
      const start = config.manifesto.start + index * config.manifesto.stagger;

      const reveal = phase(
        progress,
        start,
        start + config.manifesto.duration,
        config.manifesto.ease,
      );

      const direction = index % 2 === 0 ? -1 : 1;

      set(line, "--expansion-line-opacity", String(reveal));

      set(
        line,
        "--expansion-line-x",
        `${direction * (1 - reveal) * config.manifesto.horizontalDistance}px`,
      );

      set(
        line,
        "--expansion-line-y",
        `${(1 - reveal) * config.manifesto.verticalDistance}px`,
      );

      set(line, "--expansion-line-mask", `${(1 - reveal) * 100}%`);
    });

    /* ===================================
       06 — EDITORIAL DIVIDERS
    =================================== */

    const divider = phase(
      progress,
      config.divider.start,
      config.divider.end,
      config.divider.ease,
    );

    set(stage, "--expansion-divider-scale", String(divider));

    /* ===================================
       07 — COMPANY INFORMATION
    =================================== */

    const copy = phase(
      progress,
      config.copy.start,
      config.copy.end,
      config.copy.ease,
    );

    set(stage, "--expansion-copy-opacity", String(copy));

    set(stage, "--expansion-copy-y", `${(1 - copy) * config.copy.distance}px`);

    /* ===================================
       ACCESSIBILITY
    =================================== */

    setAria(intro, progress >= 0.4);

    setAria(expansion, progress < 0.28);
  }

  /* =====================================
     CLEANUP
  ===================================== */

  function restoreAria(
    element: HTMLElement | null,
    value: string | null | undefined,
  ) {
    if (!element) return;

    if (value == null) {
      element.removeAttribute("aria-hidden");
    } else {
      element.setAttribute("aria-hidden", value);
    }
  }

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    originals.forEach((properties, element) => {
      properties.forEach(({ value, priority }, property) => {
        if (value) {
          element.style.setProperty(property, value, priority);
        } else {
          element.style.removeProperty(property);
        }
      });
    });

    originals.clear();

    restoreAria(expansion, originalExpansionAria);
    restoreAria(intro, originalIntroAria);
  }

  render(0);

  return {
    render,
    destroy,
  };
}
