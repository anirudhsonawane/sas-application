import gsap from "gsap";

/* =========================================
   AYUSH — SERVICES MOTION

   EDITORIAL PARALLAX
========================================= */

export const SERVICES_MOTION = {
  forwardDuration: 2.0,
  reverseDuration: 2.0,

  ease: "power3.inOut",

  /* Main page displacement */

  parallax: {
    outgoingTravel: 17,
    incomingTravel: 100,

    outgoingScale: 0.965,
  },

  /* Heading moves independently */

  heading: {
    travel: 35,

    start: 0,
    end: 1,

    ease: "none",
  },

  /* Staggered card parallax */

  tiles: {
    travel: 18,

    start: 0.15,
    duration: 0.55,
    stagger: 0.035,

    ease: "power2.inOut",
  },

  /* Existing colour-only hover */

  hover: {
    duration: 1.0,
  },
};

/* =========================================
   TYPES
========================================= */

type BubbleOptions = {
  amplitude: number;
  segments: number;
  ease: string;
};

type SavedStyle = {
  value: string;
  priority: string;
};

type ParallaxState = {
  outgoingTransform: string;
  incomingTransform: string;
};

/* =========================================
   UTILITIES
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function phase(progress: number, start: number, end: number, ease: string) {
  const normalized = clamp((progress - start) / Math.max(0.00001, end - start));

  return gsap.parseEase(ease)(normalized);
}

/* =========================================
   ORIGINAL HOMEPAGE BUBBLE SWIPE

   This helper is still required by the
   existing Home -> About Us animation.

   Do not remove.
========================================= */

export function createBubbleMask(value: number, options: BubbleOptions) {
  const progress = clamp(value);

  if (progress <= 0.00001) {
    return "inset(0%)";
  }

  if (progress >= 0.99999) {
    return "inset(0% 0% 100% 0%)";
  }

  const eased = gsap.parseEase(options.ease)(progress);

  const curvature = Math.sin(Math.PI * eased) * options.amplitude;

  const baseHeight = 1 - eased;

  const points = ["0% 0%", "100% 0%"];

  for (let index = options.segments; index >= 0; index--) {
    const x = index / options.segments;

    const y = clamp(baseHeight - Math.sin(Math.PI * x) * curvature);

    points.push(`${(x * 100).toFixed(3)}% ` + `${(y * 100).toFixed(3)}%`);
  }

  return `polygon(${points.join(", ")})`;
}

/* =========================================
   INITIALIZE SERVICES MOTION
========================================= */

export function initializeServicesMotion(section: HTMLElement) {
  const config = SERVICES_MOTION;

  const header = section.querySelector<HTMLElement>(".services-header");

  const tiles = Array.from(
    section.querySelectorAll<HTMLElement>(".services-tile"),
  );

  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  const listeners: Array<() => void> = [];

  let destroyed = false;

  /* =====================================
     INLINE STYLE MANAGEMENT
  ===================================== */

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

  /* =====================================
     PRESERVE EXISTING COLOUR HOVER
  ===================================== */

  set(section, "--services-hover-duration", `${config.hover.duration}s`);

  tiles.forEach((tile) => {
    function handlePointerEnter(event: PointerEvent) {
      const bounds = tile.getBoundingClientRect();

      if (bounds.width <= 0 || bounds.height <= 0) {
        return;
      }

      const x = clamp((event.clientX - bounds.left) / bounds.width);

      const y = clamp((event.clientY - bounds.top) / bounds.height);

      set(tile, "--service-origin-x", `${(x * 100).toFixed(2)}%`);

      set(tile, "--service-origin-y", `${(y * 100).toFixed(2)}%`);
    }

    function handleFocus() {
      if (!tile.matches(":focus-visible")) {
        return;
      }

      set(tile, "--service-origin-x", "50%");

      set(tile, "--service-origin-y", "50%");
    }

    tile.addEventListener("pointerenter", handlePointerEnter);

    tile.addEventListener("focus", handleFocus);

    listeners.push(() => {
      tile.removeEventListener("pointerenter", handlePointerEnter);

      tile.removeEventListener("focus", handleFocus);
    });
  });

  /* =====================================
     DISABLE PREVIOUS ASSEMBLY REVEAL

     Keep the existing stylesheet.

     The new transition controls movement,
     rather than fading and scaling tiles.
  ===================================== */

  set(section, "--services-heading-reveal", "1");

  set(section, "--services-tile-reveal", "1");

  tiles.forEach((tile) => {
    set(tile, "--services-tile-reveal", "1");
  });

  /* =====================================
     EDITORIAL PARALLAX RENDERER

     0 = About Us 02
     1 = Our Services

     The master controller already eases
     scroll progress.

     Do not apply another full-page ease.
  ===================================== */

  function render(value: number): ParallaxState {
    const progress = clamp(value);

    const outgoingY = -config.parallax.outgoingTravel * progress;

    const outgoingScale = 1 + (config.parallax.outgoingScale - 1) * progress;

    const incomingY = config.parallax.incomingTravel * (1 - progress);

    const state: ParallaxState = {
      outgoingTransform:
        `translate3d(0, ${outgoingY.toFixed(4)}%, 0) ` +
        `scale(${outgoingScale.toFixed(5)})`,

      incomingTransform: `translate3d(0, ${incomingY.toFixed(4)}%, 0)`,
    };

    if (destroyed) return state;

    const isTransitioning = progress > 0 && progress < 1;

    /* ===================================
       INDEPENDENT HEADING MOVEMENT
    =================================== */

    if (header) {
      const headingProgress = phase(
        progress,
        config.heading.start,
        config.heading.end,
        config.heading.ease,
      );

      const headingY = config.heading.travel * (1 - headingProgress);

      set(
        header,
        "transform",
        progress >= 1 ? "none" : `translate3d(0, ${headingY.toFixed(4)}%, 0)`,
      );

      set(header, "will-change", isTransitioning ? "transform" : "auto");
    }

    /* ===================================
       STAGGERED TILE PARALLAX

       All five cards remain opaque.

       Their different movement speeds
       create the editorial depth effect.
    =================================== */

    tiles.forEach((tile, index) => {
      const start = config.tiles.start + index * config.tiles.stagger;

      const end = Math.min(1, start + config.tiles.duration);

      const tileProgress = phase(progress, start, end, config.tiles.ease);

      const tileY = config.tiles.travel * (1 - tileProgress);

      set(
        tile,
        "transform",
        progress >= 1 ? "none" : `translate3d(0, ${tileY.toFixed(4)}%, 0)`,
      );

      set(tile, "will-change", isTransitioning ? "transform" : "auto");
    });

    return state;
  }

  /* =====================================
     COMPLETE CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    listeners.forEach((cleanup) => {
      cleanup();
    });

    originals.forEach((properties, element) => {
      properties.forEach(({ value, priority }, property) => {
        if (value) {
          element.style.setProperty(property, value, priority);
        } else {
          element.style.removeProperty(property);
        }
      });
    });

    listeners.length = 0;

    originals.clear();
  }

  render(0);

  return {
    render,
    destroy,
  };
}
