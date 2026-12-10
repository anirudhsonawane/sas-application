import gsap from "gsap";

/* =========================================
   AYUSH — TRUSTED CLIENTS MOTION
========================================= */

export const TRUSTED_CLIENTS_MOTION = {
  /* =====================================
     SCROLL TRANSITION
  ===================================== */

  forwardDuration: 1.2,
  reverseDuration: 1.2,

  ease: "none",

  sectionHeight: 45,

  /* =====================================
     SOFT SCALE REVEAL
  ===================================== */

  canvas: {
    start: 0,
    end: 1,
  },

  content: {
    start: 0.1,
    end: 0.9,

    initialScale: 0.94,
  },

  /* =====================================
     DOCK MAGNIFICATION
  ===================================== */

  dock: {
    magnification: 1.6,

    duration: 0.65,

    ease: "power3.out",

    falloff: 0.75,
  },

  /* =====================================
     AUTOMATIC LOGO FOCUS
  ===================================== */

  autoplay: {
    enabled: true,

    interval: 2.2,

    direction: "ping-pong",
  },
};

/* =========================================
   TYPES
========================================= */

type SavedStyle = {
  property: string;
  value: string;
  priority: string;
};

/* =========================================
   UTILITIES
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(value: number) {
  const progress = clamp(value);

  return progress * progress * (3 - 2 * progress);
}

function phase(progress: number, start: number, end: number) {
  return smooth((progress - start) / Math.max(0.00001, end - start));
}

function saveStyle(element: HTMLElement, property: string): SavedStyle {
  return {
    property,
    value: element.style.getPropertyValue(property),
    priority: element.style.getPropertyPriority(property),
  };
}

function restoreStyle(element: HTMLElement, style: SavedStyle) {
  if (style.value) {
    element.style.setProperty(style.property, style.value, style.priority);
  } else {
    element.style.removeProperty(style.property);
  }
}

function restoreAttribute(
  element: HTMLElement,
  attribute: string,
  value: string | null,
) {
  if (value === null) {
    element.removeAttribute(attribute);
  } else {
    element.setAttribute(attribute, value);
  }
}

/* =========================================
   01 — MASTER SCROLL REVEAL

   Called only by about-motion.ts.

   Does not create another ScrollTrigger
   or register independent scroll events.
========================================= */

export function initializeTrustedClientsReveal(section: HTMLElement) {
  const config = TRUSTED_CLIENTS_MOTION;

  const originals = [
    saveStyle(section, "--trusted-content-reveal"),

    saveStyle(section, "--trusted-card-scale"),
  ];

  const originalActive = section.getAttribute("data-trusted-active");

  let destroyed = false;

  function setProgressProperty(property: string, value: number) {
    const formatted = value.toFixed(5);

    if (section.style.getPropertyValue(property) !== formatted) {
      section.style.setProperty(property, formatted);
    }
  }

  function render(value: number) {
    const progress = clamp(value);

    const travel = phase(progress, config.canvas.start, config.canvas.end);

    if (destroyed) {
      return travel;
    }

    /* Fade in and scale the inner card */

    const contentProgress = phase(
      progress,
      config.content.start,
      config.content.end,
    );

    const scale =
      config.content.initialScale +
      (1 - config.content.initialScale) * contentProgress;

    setProgressProperty("--trusted-content-reveal", contentProgress);

    setProgressProperty("--trusted-card-scale", scale);

    /*
      Autoplay is available only at the
      completed Trusted Clients scroll stop.
    */

    const active = progress >= 1 ? "true" : "false";

    if (section.getAttribute("data-trusted-active") !== active) {
      section.setAttribute("data-trusted-active", active);
    }

    /*
      The master controller uses this
      eased travel to move Methodology
      and the compact client panel together.
    */

    return travel;
  }

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    originals.forEach((style) => {
      restoreStyle(section, style);
    });

    restoreAttribute(section, "data-trusted-active", originalActive);
  }

  render(0);

  return {
    render,
    destroy,
  };
}

/* =========================================
   02 — GSAP DOCK MAGNIFICATION

   Called by trustedClients.tsx.

   Handles:
   - Pointer hover
   - Keyboard focus
   - Mobile tap
   - Automatic logo focus
   - Visibility and reduced motion
========================================= */

export function initializeTrustedClientsDock(section: HTMLElement) {
  const dockElement = section.querySelector<HTMLElement>(
    ".trusted-clients-dock",
  );

  if (!dockElement) {
    return {
      destroy: () => {},
    };
  }

  const dock: HTMLElement = dockElement;

  const slots = Array.from(
    dock.querySelectorAll<HTMLButtonElement>(".trusted-client-slot"),
  );

  const entries = slots.flatMap((slot) => {
    const tile = slot.querySelector<HTMLElement>(".trusted-client-tile");

    return tile ? [{ slot, tile }] : [];
  });

  if (!entries.length) {
    return {
      destroy: () => {},
    };
  }

  const config = TRUSTED_CLIENTS_MOTION;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const track = section.closest<HTMLElement>(".ayush-cascade-track");

  const events = new AbortController();

  const originalSectionStyles = [
    saveStyle(section, "--trusted-max-scale"),

    saveStyle(section, "--trusted-hover-duration"),
  ];

  const originalEntries = entries.map(({ slot, tile }) => ({
    active: slot.getAttribute("data-active"),

    pressed: slot.getAttribute("aria-pressed"),

    scale: saveStyle(tile, "--dock-scale"),
  }));

  const tweens: (gsap.core.Tween | undefined)[] = [];

  let destroyed = false;

  let activeIndex = Math.floor((entries.length - 1) / 2);

  let direction: 1 | -1 = 1;

  let hovered = false;
  let focused = false;

  let inViewport = !("IntersectionObserver" in window);

  let autoplayTimer: number | undefined;

  /* =====================================
     APPLY SHARED CSS CONTROLS
  ===================================== */

  section.style.setProperty(
    "--trusted-max-scale",
    String(config.dock.magnification),
  );

  section.style.setProperty(
    "--trusted-hover-duration",
    `${config.dock.duration}s`,
  );

  /* =====================================
     MAGNIFICATION FALLOFF

     Selected logo = 1.60x.

     Adjacent logos progressively reduce
     in size based on their distance.
  ===================================== */

  function getMagnification(index: number) {
    const distance = Math.abs(index - activeIndex);

    const weight = Math.exp(-distance * config.dock.falloff);

    return 1 + (config.dock.magnification - 1) * weight;
  }

  /* =====================================
     RENDER CURRENT LOGO FOCUS
  ===================================== */

  function renderDock(immediate = false) {
    if (destroyed) return;

    entries.forEach(({ slot, tile }, index) => {
      const active = index === activeIndex;

      const scale = getMagnification(index);

      slot.setAttribute("data-active", String(active));

      slot.setAttribute("aria-pressed", String(active));

      tweens[index]?.kill();

      tweens[index] = undefined;

      /* Reduced-motion accessibility */

      if (immediate || reducedMotion.matches) {
        tile.style.setProperty("--dock-scale", scale.toFixed(5));

        return;
      }

      /* Smooth GSAP magnification */

      tweens[index] = gsap.to(tile, {
        "--dock-scale": scale,

        duration: config.dock.duration,

        ease: config.dock.ease,

        overwrite: "auto",
      });
    });
  }

  function selectClient(index: number) {
    const next = Math.max(0, Math.min(entries.length - 1, index));

    if (next === activeIndex) {
      return;
    }

    activeIndex = next;

    renderDock();
  }

  /* =====================================
     AUTOPLAY AVAILABILITY
  ===================================== */

  function canAutoplay() {
    const cascadeReady = Boolean(section.closest(".ayush-cascade-ready"));

    const active =
      !cascadeReady || section.getAttribute("data-trusted-active") === "true";

    return (
      !destroyed &&
      config.autoplay.enabled &&
      entries.length > 1 &&
      inViewport &&
      active &&
      !section.inert &&
      !document.hidden &&
      !reducedMotion.matches &&
      !hovered &&
      !focused
    );
  }

  /* =====================================
     AUTOPLAY TIMER
  ===================================== */

  function clearAutoplay() {
    if (autoplayTimer !== undefined) {
      window.clearTimeout(autoplayTimer);

      autoplayTimer = undefined;
    }
  }

  function scheduleAutoplay() {
    clearAutoplay();

    if (!canAutoplay()) return;

    autoplayTimer = window.setTimeout(() => {
      autoplayTimer = undefined;

      if (!canAutoplay()) return;

      if (config.autoplay.direction === "ping-pong") {
        if (activeIndex >= entries.length - 1) {
          direction = -1;
        } else if (activeIndex <= 0) {
          direction = 1;
        }

        selectClient(activeIndex + direction);
      } else {
        selectClient((activeIndex + 1) % entries.length);
      }

      scheduleAutoplay();
    }, config.autoplay.interval * 1000);
  }

  /* =====================================
     POINTER / KEYBOARD / TAP INTERACTION
  ===================================== */

  entries.forEach(({ slot }, index) => {
    slot.addEventListener(
      "pointerenter",
      () => {
        hovered = true;

        clearAutoplay();

        selectClient(index);
      },
      { signal: events.signal },
    );

    slot.addEventListener(
      "focus",
      () => {
        focused = true;

        clearAutoplay();

        selectClient(index);
      },
      { signal: events.signal },
    );

    slot.addEventListener(
      "click",
      () => {
        selectClient(index);

        scheduleAutoplay();
      },
      { signal: events.signal },
    );
  });

  dock.addEventListener(
    "pointerenter",
    () => {
      hovered = true;

      clearAutoplay();
    },
    { signal: events.signal },
  );

  dock.addEventListener(
    "pointerleave",
    () => {
      hovered = false;

      scheduleAutoplay();
    },
    { signal: events.signal },
  );

  dock.addEventListener(
    "focusout",
    (event) => {
      if (
        !(event.relatedTarget instanceof Node) ||
        !dock.contains(event.relatedTarget)
      ) {
        focused = false;

        scheduleAutoplay();
      }
    },
    { signal: events.signal },
  );

  /* =====================================
     SECTION VISIBILITY

     Avoid continuously animating logos
     while other pages are active.
  ===================================== */

  const visibilityObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry) return;

            inViewport = entry.isIntersecting && entry.intersectionRatio >= 0.5;

            scheduleAutoplay();
          },
          {
            threshold: [0, 0.5, 1],
          },
        )
      : null;

  visibilityObserver?.observe(section);

  /* =====================================
     MASTER CONTROLLER SYNCHRONIZATION
  ===================================== */

  const stateObserver = new MutationObserver(() => {
    const active = section.getAttribute("data-trusted-active");

    if (active === "false") {
      hovered = false;
      focused = false;
    }

    scheduleAutoplay();
  });

  stateObserver.observe(section, {
    attributes: true,

    attributeFilter: ["data-trusted-active", "inert"],
  });

  if (track) {
    stateObserver.observe(track, {
      attributes: true,

      attributeFilter: ["class"],
    });
  }

  /* =====================================
     BROWSER TAB VISIBILITY
  ===================================== */

  document.addEventListener("visibilitychange", scheduleAutoplay, {
    signal: events.signal,
  });

  function handleReducedMotion() {
    renderDock(true);

    scheduleAutoplay();
  }

  reducedMotion.addEventListener("change", handleReducedMotion, {
    signal: events.signal,
  });

  /* =====================================
     INITIAL CENTRAL LOGO FOCUS
  ===================================== */

  renderDock(true);

  scheduleAutoplay();

  /* =====================================
     COMPLETE CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    clearAutoplay();

    events.abort();

    visibilityObserver?.disconnect();

    stateObserver.disconnect();

    tweens.forEach((tween) => {
      tween?.kill();
    });

    entries.forEach(({ slot, tile }, index) => {
      const original = originalEntries[index];

      restoreAttribute(slot, "data-active", original.active);

      restoreAttribute(slot, "aria-pressed", original.pressed);

      restoreStyle(tile, original.scale);
    });

    originalSectionStyles.forEach((style) => {
      restoreStyle(section, style);
    });
  }

  return {
    destroy,
  };
}
