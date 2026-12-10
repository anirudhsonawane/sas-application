import gsap from "gsap";

/* =========================================
   AYUSH — TRUSTED CLIENTS MOTION

   CONTINUOUS ROTATING LOGO CAROUSEL
========================================= */

export const TRUSTED_CLIENTS_MOTION = {
  /* =====================================
     EXISTING SCROLL TRANSITION

     Preserve Soft Scale Reveal.
  ===================================== */

  forwardDuration: 1.2,
  reverseDuration: 1.2,

  ease: "none",

  sectionHeight: 45,

  /* =====================================
     EXISTING SOFT SCALE REVEAL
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
     AUTOMATIC CENTRE MAGNIFICATION
  ===================================== */

  dock: {
    magnification: 1.6,

    /*
      Higher falloff produces a more
      concentrated magnification effect.

      Lower falloff magnifies more
      neighbouring logos.
    */

    falloff: 0.75,

    /*
      Base tile width relative to the
      distance between logo centres.
    */

    tileRatio: 0.64,

    maxTileSize: 80,
  },

  /* =====================================
     CONTINUOUS ROTATION

     Interval = time taken for one logo
     to travel to the next logo position.

     Nine logos × 2.2s = 19.8s per loop.
  ===================================== */

  autoplay: {
    enabled: true,

    interval: 2.2,

    ease: "none",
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

type DockController = {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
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

/* Positive modulo for seamless looping */

function wrap(value: number, length: number) {
  return ((value % length) + length) % length;
}

/* =========================================
   INLINE STYLE MANAGEMENT
========================================= */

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
   01 — EXISTING MASTER SCROLL REVEAL

   Methodology -> Trusted Clients

   This function remains compatible
   with the existing about-motion.ts.

   No changes to the shared scroll
   controller are required.
========================================= */

export function initializeTrustedClientsReveal(section: HTMLElement) {
  const config = TRUSTED_CLIENTS_MOTION;

  const originals = [
    saveStyle(section, "--trusted-content-reveal"),

    saveStyle(section, "--trusted-card-scale"),
  ];

  const originalActive = section.getAttribute("data-trusted-active");

  let destroyed = false;

  /* =====================================
     UPDATE ANIMATION VARIABLE
  ===================================== */

  function setProgressProperty(property: string, value: number) {
    const formatted = value.toFixed(5);

    if (section.style.getPropertyValue(property) !== formatted) {
      section.style.setProperty(property, formatted);
    }
  }

  /* =====================================
     MASTER REVEAL RENDERER
  ===================================== */

  function render(value: number) {
    const progress = clamp(value);

    const travel = phase(progress, config.canvas.start, config.canvas.end);

    if (destroyed) {
      return travel;
    }

    /* Existing content fade and scale */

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
      Rotation begins only when the
      Trusted Clients scroll transition
      reaches its completed state.
    */

    const active = progress >= 1 ? "true" : "false";

    if (section.getAttribute("data-trusted-active") !== active) {
      section.setAttribute("data-trusted-active", active);
    }

    return travel;
  }

  /* =====================================
     COMPLETE REVEAL CLEANUP
  ===================================== */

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
   02 — CONTINUOUS LOGO CAROUSEL

   Replaces the previous hover-based
   Dock Magnification Effect.

   The logo strip continuously moves
   from right to left.

   The centre focus stays stationary.
========================================= */

export function initializeTrustedClientsDock(
  section: HTMLElement,
): DockController {
  const dockElement = section.querySelector<HTMLElement>(
    ".trusted-clients-dock",
  );

  const trackElement = section.querySelector<HTMLElement>(
    ".trusted-clients-track",
  );

  /* =====================================
     REQUIRED ELEMENT VALIDATION
  ===================================== */

  if (!dockElement || !trackElement) {
    return {
      setPaused: () => {},
      destroy: () => {},
    };
  }

  const dock: HTMLElement = dockElement;

  const track: HTMLElement = trackElement;

  const slots = Array.from(
    track.querySelectorAll<HTMLElement>(".trusted-client-slot"),
  );

  const clientCount = Number(dock.dataset.clientCount ?? 0);

  /*
    The carousel requires three
    complete sequences.

    If there are fewer than two logos,
    preserve the static layout.
  */

  if (
    !Number.isInteger(clientCount) ||
    clientCount < 2 ||
    slots.length !== clientCount * 3
  ) {
    return {
      setPaused: () => {},
      destroy: () => {},
    };
  }

  const config = TRUSTED_CLIENTS_MOTION;

  const html = document.documentElement;

  const cascadeTrack = section.closest<HTMLElement>(".ayush-cascade-track");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const events = new AbortController();

  /* =====================================
     SAVE ORIGINAL STYLES
  ===================================== */

  const originalSectionStyles = [saveStyle(section, "--trusted-max-scale")];

  const originalDockStyles = [saveStyle(dock, "--trusted-dock-base")];

  const originalReady = dock.getAttribute("data-dock-ready");

  const originalSlotStyles = slots.map((slot) => [
    saveStyle(slot, "--dock-x"),

    saveStyle(slot, "--dock-scale"),

    saveStyle(slot, "--dock-focus"),

    saveStyle(slot, "z-index"),
  ]);

  /* =====================================
     CAROUSEL STATE
  ===================================== */

  let destroyed = false;

  let manuallyPaused = false;

  let inViewport = !("IntersectionObserver" in window);

  let pitch = 0;

  let tileSize = 0;

  let ready = false;

  /*
    Initially display the middle client
    at the exact centre.
  */

  const initialOffset = Math.floor((clientCount - 1) / 2);

  const state = {
    offset: initialOffset,
  };

  /* =====================================
     SHARED MAGNIFICATION CONTROL
  ===================================== */

  section.style.setProperty(
    "--trusted-max-scale",
    String(config.dock.magnification),
  );

  /* =====================================
     RESPONSIVE LOGO MEASUREMENTS

     Desktop: 9 logo positions
     Tablet:  7 logo positions
     Mobile:  5 logo positions

     Calculate tile size from the real
     carousel width and section height.
  ===================================== */

  function measure() {
    if (destroyed) return;

    const width = dock.clientWidth;

    const height = section.clientHeight;

    if (width <= 0 || height <= 0) {
      pitch = 0;

      return;
    }

    const style = window.getComputedStyle(section);

    const configuredCount = Number(
      style.getPropertyValue("--trusted-visible-count").trim(),
    );

    const visibleCount = Math.max(
      1,

      Math.min(
        clientCount,

        Number.isFinite(configuredCount) && configuredCount > 0
          ? Math.floor(configuredCount)
          : 9,
      ),
    );

    pitch = width / visibleCount;

    /*
      Keep enough space between tiles
      even when adjacent logos magnify.
    */

    const heightRatio = height < 250 ? 0.17 : 0.21;

    const maximumByHeight = height * heightRatio;

    const nextSize = Math.max(
      1,

      Math.min(
        pitch * config.dock.tileRatio,

        config.dock.maxTileSize,

        maximumByHeight,
      ),
    );

    if (Math.abs(nextSize - tileSize) > 0.1) {
      tileSize = nextSize;

      dock.style.setProperty("--trusted-dock-base", `${tileSize.toFixed(3)}px`);
    }

    renderCarousel();
  }

  /* =====================================
     CENTRE MAGNIFICATION

     A logo at the exact centre is 1.60x.

     Other logos gradually decrease
     in size according to their distance.
  ===================================== */

  function getMagnification(distance: number) {
    const weight = Math.exp(-Math.abs(distance) * config.dock.falloff);

    return 1 + (config.dock.magnification - 1) * weight;
  }

  /* =====================================
     CENTRE COLOUR FOCUS

     Smoothly crossfade:

     White tile -> Navy tile
     Original logo -> White logo

     Focus does not depend on the mouse.
  ===================================== */

  function getFocus(distance: number) {
    return smooth(1 - Math.abs(distance));
  }

  /* =====================================
     MAIN CAROUSEL RENDERER
  ===================================== */

  function renderCarousel() {
    if (destroyed || pitch <= 0 || reducedMotion.matches) {
      return;
    }

    /*
      Keep the focus within the middle
      repeated sequence.

      When the animation wraps, the
      neighbouring identical sequence
      takes its place seamlessly.
    */

    const offset = wrap(state.offset, clientCount);

    const centre = clientCount + offset;

    slots.forEach((slot, index) => {
      const distance = index - centre;

      const x = distance * pitch;

      const scale = getMagnification(distance);

      const focus = getFocus(distance);

      /*
        Horizontal position.
      */

      slot.style.setProperty("--dock-x", `${x.toFixed(4)}px`);

      /*
        Continuous magnification.
      */

      slot.style.setProperty("--dock-scale", scale.toFixed(5));

      /*
        Continuous navy and logo
        colour crossfade.
      */

      slot.style.setProperty("--dock-focus", focus.toFixed(5));

      /*
        Logos near the centre render
        above more distant logos.
      */

      slot.style.zIndex = String(Math.round(scale * 100));
    });
  }

  /* =====================================
     CONTINUOUS GSAP ROTATION

     Single infinite tween.

     No setInterval.
     No ping-pong animation.
     No pointerenter or pointerleave.
     No individual hover tweens.

     Linear motion ensures the carousel
     maintains a constant speed.
  ===================================== */

  const rotation = gsap.to(state, {
    offset: initialOffset + clientCount,

    duration: clientCount * Math.max(0.1, config.autoplay.interval),

    ease: config.autoplay.ease,

    repeat: -1,

    paused: true,

    onUpdate: renderCarousel,
  });

  /* =====================================
     ANIMATION AVAILABILITY
  ===================================== */

  function canUseCarousel() {
    return (
      !destroyed &&
      config.autoplay.enabled &&
      !reducedMotion.matches &&
      pitch > 0
    );
  }

  /* =====================================
     ACTIVATE ANIMATED LAYOUT

     The static fallback remains visible
     if animation is disabled.
  ===================================== */

  function updateReadyState() {
    const nextReady = canUseCarousel();

    if (nextReady === ready) {
      return;
    }

    ready = nextReady;

    if (ready) {
      renderCarousel();

      dock.setAttribute("data-dock-ready", "true");
    } else {
      dock.removeAttribute("data-dock-ready");
    }
  }

  /* =====================================
     PLAYBACK AVAILABILITY
  ===================================== */

  function canPlay() {
    const cascadeReady = Boolean(
      cascadeTrack?.classList.contains("ayush-cascade-ready"),
    );

    const active =
      !cascadeReady || section.getAttribute("data-trusted-active") === "true";

    return (
      ready &&
      !destroyed &&
      !manuallyPaused &&
      inViewport &&
      active &&
      !section.inert &&
      !document.hidden &&
      !html.classList.contains("is-loading") &&
      !reducedMotion.matches
    );
  }

  /* =====================================
     PLAY / PAUSE CONTROLLER

     Resume from the exact previous
     position rather than restarting.
  ===================================== */

  function updatePlayback() {
    if (destroyed) return;

    updateReadyState();

    if (canPlay()) {
      rotation.resume();
    } else {
      rotation.pause();
    }
  }

  function setPaused(paused: boolean) {
    if (destroyed) return;

    manuallyPaused = paused;

    updatePlayback();
  }

  /* =====================================
     VIEWPORT VISIBILITY

     Stop all continuous motion while
     the client section is off-screen.
  ===================================== */

  const visibilityObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entry) return;

            inViewport = entry.isIntersecting && entry.intersectionRatio >= 0.5;

            updatePlayback();
          },

          {
            threshold: [0, 0.5, 1],
          },
        )
      : null;

  visibilityObserver?.observe(section);

  /* =====================================
     RESPONSIVE RESIZE CONTROLLER
  ===================================== */

  function handleResize() {
    measure();

    updatePlayback();
  }

  const resizeObserver =
    "ResizeObserver" in window ? new ResizeObserver(handleResize) : null;

  resizeObserver?.observe(dock);

  resizeObserver?.observe(section);

  window.addEventListener("resize", handleResize, {
    passive: true,
    signal: events.signal,
  });

  /* =====================================
     EXISTING MASTER SCROLL INTEGRATION

     The master controller determines
     when Trusted Clients is fully active.

     No additional ScrollTrigger.
  ===================================== */

  const stateObserver = new MutationObserver(() => {
    updatePlayback();
  });

  stateObserver.observe(section, {
    attributes: true,

    attributeFilter: ["data-trusted-active", "inert"],
  });

  if (cascadeTrack) {
    stateObserver.observe(cascadeTrack, {
      attributes: true,

      attributeFilter: ["class"],
    });
  }

  /* Existing preloader synchronization */

  stateObserver.observe(html, {
    attributes: true,

    attributeFilter: ["class"],
  });

  /* =====================================
     BROWSER TAB VISIBILITY
  ===================================== */

  document.addEventListener(
    "visibilitychange",

    updatePlayback,

    {
      signal: events.signal,
    },
  );

  /* =====================================
     REDUCED MOTION

     Disable continuous rotation if
     requested through system settings.
  ===================================== */

  function handleReducedMotion() {
    measure();

    updatePlayback();
  }

  reducedMotion.addEventListener(
    "change",

    handleReducedMotion,

    {
      signal: events.signal,
    },
  );

  /* =====================================
     INITIALIZE CAROUSEL
  ===================================== */

  measure();

  updatePlayback();

  /* =====================================
     COMPLETE CLEANUP

     Supports React Strict Mode,
     hot reload and preloader replay.
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    rotation.kill();

    events.abort();

    visibilityObserver?.disconnect();

    resizeObserver?.disconnect();

    stateObserver.disconnect();

    restoreAttribute(
      dock,

      "data-dock-ready",

      originalReady,
    );

    originalSectionStyles.forEach((style) => {
      restoreStyle(section, style);
    });

    originalDockStyles.forEach((style) => {
      restoreStyle(dock, style);
    });

    slots.forEach((slot, index) => {
      originalSlotStyles[index].forEach((style) => {
        restoreStyle(slot, style);
      });
    });
  }

  return {
    setPaused,
    destroy,
  };
}
