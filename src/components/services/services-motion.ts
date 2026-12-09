import gsap from "gsap";

/* =========================================
   AYUSH — SERVICES MOTION CONTROLS
========================================= */

export const SERVICES_MOTION = {
  /* About Us 02 -> Services */

  forwardDuration: 1.2,
  reverseDuration: 1.2,

  ease: "none",

  /* Signature Bubble Swipe */

  bubble: {
    amplitude: 0.14,
    mobileAmplitude: 0.12,

    segments: 64,

    ease: "power1.inOut",
  },

  /* Heading entrance */

  heading: {
    start: 0.12,
    end: 0.8,

    ease: "power3.out",
  },

  /* Staggered mosaic reveal */

  tiles: {
    start: 0.18,

    duration: 0.58,
    stagger: 0.055,

    ease: "power3.out",
  },

  /* Liquid hover */

  hover: {
    duration: 0.55,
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
   REUSABLE BUBBLE SWIPE

   The outgoing panel retracts upward.

   The incoming panel remains beneath it.

   Uses the same curved geometry as the
   original homepage animation.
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

  const tiles = Array.from(
    section.querySelectorAll<HTMLElement>(".services-tile"),
  );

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

  const listeners: Array<() => void> = [];

  let destroyed = false;

  /* =====================================
     CSS VARIABLE MANAGEMENT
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

  set(section, "--services-hover-duration", `${config.hover.duration}s`);

  /* =====================================
     CURSOR-ORIGIN LIQUID TILE FILL

     Capture the cursor's entry position.

     Do not continually move the origin
     during hover, which would cause jitter.
  ===================================== */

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
     SCROLL PROGRESS RENDERER

     0 = About Us 02
     1 = Services fully revealed
  ===================================== */

  function render(value: number) {
    if (destroyed) return;

    const progress = clamp(value);

    /* HEADING REVEAL */

    const heading = phase(
      progress,
      config.heading.start,
      config.heading.end,
      config.heading.ease,
    );

    set(section, "--services-heading-reveal", String(heading));

    /* STAGGERED SERVICE TILES */

    tiles.forEach((tile, index) => {
      const start = config.tiles.start + index * config.tiles.stagger;

      const end = start + config.tiles.duration;

      const reveal = phase(progress, start, end, config.tiles.ease);

      set(tile, "--services-tile-reveal", String(reveal));
    });
  }

  /* =====================================
     CLEANUP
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

    originals.clear();
  }

  render(0);

  return {
    render,
    destroy,
  };
}
