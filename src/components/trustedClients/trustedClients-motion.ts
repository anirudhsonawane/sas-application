import gsap from "gsap";

/* =========================================
   AYUSH — TRUSTED CLIENTS MOTION

   LAYERED PARALLAX
   ALWAYS-ACTIVE INFINITE LOGO CAROUSEL
========================================= */

export const TRUSTED_CLIENTS_MOTION = {
  /* =====================================
     SCROLL TRANSITION
  ===================================== */

  forwardDuration: 1.4,
  reverseDuration: 1.4,

  ease: "none",

  sectionHeight: 45,

  /* =====================================
     LAYERED PARALLAX
  ===================================== */

  canvas: {
    start: 0,
    end: 1,
  },

  parallax: {
    methodology: {
      headingTravel: -12,
      upperStepsTravel: -12,
      lowerStepsTravel: -4,
      imageTravel: -3,
    },

    heading: {
      start: 0.08,
      end: 0.83,
      travel: 45,
    },

    logos: {
      start: 0.18,
      end: 0.94,
      travel: 25,
    },

    description: {
      start: 0.35,
      end: 1,
    },
  },

  /* =====================================
     UNIFORM CLIENT LOGOS
  ===================================== */

  dock: {
    magnification: 1.0,

    falloff: 0.75,

    tileRatio: 0.64,

    maxTileSize: 80,
  },

  /* =====================================
     ALWAYS-ACTIVE CONTINUOUS ROTATION

     Starts immediately after mounting.

     Independent of:
     - Scroll position
     - Section visibility
     - Master scroll controller
     - Section inert state
     - Preloader state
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

type LayerState = {
  element: HTMLElement;
  styles: SavedStyle[];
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

function saveLayer(element: HTMLElement): LayerState {
  return {
    element,

    styles: [
      saveStyle(element, "transform"),

      saveStyle(element, "opacity"),

      saveStyle(element, "will-change"),
    ],
  };
}

function restoreLayer(layer: LayerState) {
  layer.styles.forEach((style) => {
    restoreStyle(layer.element, style);
  });
}

function setStyle(element: HTMLElement, property: string, value: string) {
  if (element.style.getPropertyValue(property) !== value) {
    element.style.setProperty(property, value);
  }
}

/* =========================================
   VERTICAL LAYER MOVEMENT
========================================= */

function translateLayer(
  element: HTMLElement,
  distance: number,
  transitioning: boolean,
) {
  setStyle(
    element,

    "transform",

    `translate3d(0, ${distance.toFixed(5)}%, 0)`,
  );

  setStyle(
    element,

    "will-change",

    transitioning ? "transform" : "auto",
  );
}

/* =========================================
   INCOMING CONTENT REVEAL
========================================= */

function revealLayer(element: HTMLElement, progress: number, travel: number) {
  const value = clamp(progress);

  const distance = (1 - value) * travel;

  setStyle(element, "opacity", value.toFixed(5));

  setStyle(
    element,

    "transform",

    `translate3d(0, ${distance.toFixed(5)}%, 0)`,
  );

  setStyle(
    element,

    "will-change",

    value > 0 && value < 1 ? "transform, opacity" : "auto",
  );
}

/* =========================================
   01 — LAYERED PARALLAX SCROLL REVEAL

   Our Methodology -> Trusted Clients

   Existing animation remains unchanged.

   This module no longer controls
   continuous carousel playback.
========================================= */

export function initializeTrustedClientsReveal(section: HTMLElement) {
  const config = TRUSTED_CLIENTS_MOTION;

  /* =====================================
     OUTGOING METHODOLOGY ELEMENTS
  ===================================== */

  const aboutPage = section.closest<HTMLElement>(".about-page");

  const methodology =
    aboutPage?.querySelector<HTMLElement>(".methodology-stage") ?? null;

  const methodologyHeader =
    methodology?.querySelector<HTMLElement>(".methodology-header") ?? null;

  const methodologySteps = methodology
    ? Array.from(methodology.querySelectorAll<HTMLElement>(".methodology-step"))
    : [];

  const methodologyImage =
    methodology?.querySelector<HTMLElement>(".methodology-visual") ?? null;

  /* =====================================
     INCOMING CLIENT ELEMENTS
  ===================================== */

  const clientsHeader = section.querySelector<HTMLElement>(
    ".trusted-clients-header",
  );

  const clientsDock = section.querySelector<HTMLElement>(
    ".trusted-clients-dock",
  );

  const clientsDescription = section.querySelector<HTMLElement>(
    ".trusted-clients-description",
  );

  /* =====================================
     SAVE METHODOLOGY LAYERS
  ===================================== */

  const methodologyLayers: HTMLElement[] = [
    ...(methodologyHeader ? [methodologyHeader] : []),

    ...methodologySteps,

    ...(methodologyImage ? [methodologyImage] : []),
  ];

  const originalMethodologyLayers = methodologyLayers.map(saveLayer);

  /* =====================================
     SAVE TRUSTED CLIENTS LAYERS
  ===================================== */

  const clientLayers: HTMLElement[] = [
    ...(clientsHeader ? [clientsHeader] : []),

    ...(clientsDock ? [clientsDock] : []),

    ...(clientsDescription ? [clientsDescription] : []),
  ];

  const originalClientLayers = clientLayers.map(saveLayer);

  const originals = [
    saveStyle(section, "--trusted-content-reveal"),

    saveStyle(section, "--trusted-card-scale"),
  ];

  /*
    Retained for compatibility.

    The carousel no longer uses this
    attribute to determine playback.
  */

  const originalActive = section.getAttribute("data-trusted-active");

  let destroyed = false;

  let outgoingLayersActive = false;

  let incomingLayersActive = false;

  let lastProgress = -1;

  /* =====================================
     RESTORE METHODOLOGY LAYERS
  ===================================== */

  function restoreMethodologyLayers() {
    if (!outgoingLayersActive) {
      return;
    }

    outgoingLayersActive = false;

    originalMethodologyLayers.forEach(restoreLayer);
  }

  /* =====================================
     RESTORE TRUSTED CLIENTS LAYERS
  ===================================== */

  function restoreClientLayers() {
    if (!incomingLayersActive) {
      return;
    }

    incomingLayersActive = false;

    originalClientLayers.forEach(restoreLayer);
  }

  /* =====================================
     OUTGOING LAYERED PARALLAX
  ===================================== */

  function renderMethodologyParallax(progress: number, travel: number) {
    if (progress <= 0) {
      restoreMethodologyLayers();

      return;
    }

    outgoingLayersActive = true;

    const parallax = config.parallax.methodology;

    const transitioning = progress > 0 && progress < 1;

    /* Methodology heading */

    if (methodologyHeader) {
      translateLayer(
        methodologyHeader,

        parallax.headingTravel * travel,

        transitioning,
      );
    }

    /* Workflow stages */

    methodologySteps.forEach((step, index) => {
      const isUpperRow = index < 3;

      const distance = isUpperRow
        ? parallax.upperStepsTravel
        : parallax.lowerStepsTravel;

      translateLayer(
        step,

        distance * travel,

        transitioning,
      );
    });

    /* Methodology photograph */

    if (methodologyImage) {
      translateLayer(
        methodologyImage,

        parallax.imageTravel * travel,

        transitioning,
      );
    }
  }

  /* =====================================
     INCOMING CLIENTS PARALLAX
  ===================================== */

  function renderClientsParallax(progress: number) {
    if (progress >= 1) {
      restoreClientLayers();

      return;
    }

    incomingLayersActive = true;

    /* Client heading reveal */

    const headingProgress = phase(
      progress,

      config.parallax.heading.start,

      config.parallax.heading.end,
    );

    if (clientsHeader) {
      revealLayer(
        clientsHeader,

        headingProgress,

        config.parallax.heading.travel,
      );
    }

    /* Logo strip reveal */

    const logosProgress = phase(
      progress,

      config.parallax.logos.start,

      config.parallax.logos.end,
    );

    if (clientsDock) {
      revealLayer(
        clientsDock,

        logosProgress,

        config.parallax.logos.travel,
      );
    }

    /*
      The logo carousel continues
      rotating during this reveal.

      It does not wait for the scroll
      animation to complete.
    */

    /* Description reveal */

    const descriptionProgress = phase(
      progress,

      config.parallax.description.start,

      config.parallax.description.end,
    );

    if (clientsDescription) {
      setStyle(
        clientsDescription,

        "opacity",

        descriptionProgress.toFixed(5),
      );

      setStyle(
        clientsDescription,

        "will-change",

        descriptionProgress > 0 && descriptionProgress < 1 ? "opacity" : "auto",
      );
    }
  }

  /* =====================================
     MAIN SCROLL REVEAL RENDERER
  ===================================== */

  function render(value: number) {
    const progress = clamp(value);

    const travel = phase(
      progress,

      config.canvas.start,

      config.canvas.end,
    );

    if (destroyed) {
      return travel;
    }

    if (progress === lastProgress) {
      return travel;
    }

    /* Keep previous card scaling disabled */

    setStyle(section, "--trusted-content-reveal", "1");

    setStyle(section, "--trusted-card-scale", "1");

    /* Outgoing methodology layers */

    renderMethodologyParallax(
      progress,

      travel,
    );

    /* Incoming trusted clients layers */

    renderClientsParallax(progress);

    /*
      Preserve master controller
      compatibility.

      This attribute is now informational
      and does not affect logo rotation.
    */

    const active = progress >= 1 ? "true" : "false";

    if (section.getAttribute("data-trusted-active") !== active) {
      section.setAttribute("data-trusted-active", active);
    }

    lastProgress = progress;

    return travel;
  }

  /* =====================================
     SCROLL REVEAL CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    restoreMethodologyLayers();

    restoreClientLayers();

    originals.forEach((style) => {
      restoreStyle(section, style);
    });

    restoreAttribute(
      section,

      "data-trusted-active",

      originalActive,
    );
  }

  render(0);

  return {
    render,
    destroy,
  };
}

/* =========================================
   02 — ALWAYS-ACTIVE LOGO CAROUSEL

   Continuous right-to-left movement.

   Starts when the component mounts.

   Never waits for the user to reach
   the Trusted Clients section.

   No hover.
   No magnification.
   No automatic colour changes.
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

  /* Three repeated sequences required */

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

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const events = new AbortController();

  /* =====================================
     SAVE ORIGINAL INLINE STYLES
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

  let pitch = 0;

  let tileSize = 0;

  let ready = false;

  const initialOffset = Math.floor((clientCount - 1) / 2);

  const state = {
    offset: initialOffset,
  };

  /* =====================================
     UNIFORM LOGO SIZE
  ===================================== */

  section.style.setProperty(
    "--trusted-max-scale",

    String(config.dock.magnification),
  );

  /* =====================================
     RESPONSIVE MEASUREMENTS

     Desktop: 9 logo positions
     Tablet:  7 logo positions
     Mobile:  5 logo positions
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

    /* Preserve existing tile dimensions */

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

      dock.style.setProperty(
        "--trusted-dock-base",

        `${tileSize.toFixed(3)}px`,
      );
    }

    renderCarousel();
  }

  /* =====================================
     CONTINUOUS CAROUSEL RENDERER

     Only horizontal position changes.

     All logos:
     - Same size
     - Original colours
     - White tile backgrounds
  ===================================== */

  function renderCarousel() {
    if (destroyed || pitch <= 0 || reducedMotion.matches) {
      return;
    }

    const offset = wrap(
      state.offset,

      clientCount,
    );

    const centre = clientCount + offset;

    slots.forEach((slot, index) => {
      const distance = index - centre;

      const x = distance * pitch;

      /* Continuous horizontal movement */

      setStyle(
        slot,

        "--dock-x",

        `${x.toFixed(4)}px`,
      );

      /* Uniform dimensions */

      setStyle(
        slot,

        "--dock-scale",

        "1",
      );

      /* Original brand colours */

      setStyle(
        slot,

        "--dock-focus",

        "0",
      );

      /* Uniform stacking order */

      setStyle(
        slot,

        "z-index",

        "1",
      );
    });
  }

  /* =====================================
     INFINITE GSAP ROTATION

     One continuous linear tween.

     Nine logos x 2.2 seconds
     = 19.8 seconds per complete loop.

     Playback is independent of
     every scroll transition.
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
     CAROUSEL AVAILABILITY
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
     ANIMATED LAYOUT ACTIVATION
  ===================================== */

  function updateReadyState() {
    const nextReady = canUseCarousel();

    if (nextReady === ready) {
      return;
    }

    ready = nextReady;

    if (ready) {
      renderCarousel();

      dock.setAttribute(
        "data-dock-ready",

        "true",
      );
    } else {
      dock.removeAttribute("data-dock-ready");
    }
  }

  /* =====================================
     NEW — INDEPENDENT PLAYBACK

     REMOVED:
     - IntersectionObserver
     - Section visibility requirement
     - data-trusted-active requirement
     - section.inert restriction
     - Cascade controller dependency
     - Preloader restriction

     The carousel continues rotating
     while the user views any section.
  ===================================== */

  function canPlay() {
    return (
      ready &&
      !destroyed &&
      !manuallyPaused &&
      !document.hidden &&
      !reducedMotion.matches
    );
  }

  /* =====================================
     PLAYBACK CONTROLLER

     Resume from current position.

     Never restart when the user
     reaches or leaves Trusted Clients.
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

  /* =====================================
     EXISTING COMPONENT COMPATIBILITY

     Pause control remains hidden
     through trustedClientsStyle.css.
  ===================================== */

  function setPaused(paused: boolean) {
    if (destroyed) return;

    manuallyPaused = paused;

    updatePlayback();
  }

  /* =====================================
     RESPONSIVE RESIZE CONTROLLER

     Resize without restarting
     the current carousel position.
  ===================================== */

  function handleResize() {
    measure();

    updatePlayback();
  }

  const resizeObserver =
    "ResizeObserver" in window ? new ResizeObserver(handleResize) : null;

  resizeObserver?.observe(dock);

  resizeObserver?.observe(section);

  window.addEventListener(
    "resize",

    handleResize,

    {
      passive: true,

      signal: events.signal,
    },
  );

  /* =====================================
     BROWSER TAB VISIBILITY

     Only pause when the entire browser
     tab is hidden, not when scrolling
     away from Trusted Clients.

     Prevent unnecessary background
     CPU and battery consumption.
  ===================================== */

  document.addEventListener(
    "visibilitychange",

    updatePlayback,

    {
      signal: events.signal,
    },
  );

  /* =====================================
     REDUCED MOTION ACCESSIBILITY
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
     IMMEDIATE CAROUSEL INITIALIZATION

     Rotation starts here.

     No scroll event required.
     No viewport entry required.
     No animation-complete event required.
  ===================================== */

  measure();

  updatePlayback();

  /* =====================================
     COMPLETE CLEANUP

     React Strict Mode compatible.
     Hot reload compatible.
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    /* Stop GSAP animation */

    rotation.kill();

    /* Remove registered events */

    events.abort();

    /* Disconnect responsive observer */

    resizeObserver?.disconnect();

    /* Restore original dock state */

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

    /* Restore original logo styles */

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
