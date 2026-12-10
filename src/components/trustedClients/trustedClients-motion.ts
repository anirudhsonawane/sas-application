import gsap from "gsap";

/* =========================================
   AYUSH — TRUSTED CLIENTS MOTION

   LAYERED PARALLAX SCROLL TRANSITION
   CONTINUOUS UNIFORM LOGO CAROUSEL
========================================= */

export const TRUSTED_CLIENTS_MOTION = {
  /* =====================================
     MASTER SCROLL TRANSITION
  ===================================== */

  forwardDuration: 1.4,
  reverseDuration: 1.4,

  ease: "none",

  sectionHeight: 45,

  /* =====================================
     LAYERED PARALLAX

     Our Methodology -> Trusted Clients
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

     No automatic magnification.
     No hover effect.
     No automatic colour changes.
  ===================================== */

  dock: {
    magnification: 1.0,

    falloff: 0.75,

    tileRatio: 0.64,

    maxTileSize: 80,
  },

  /* =====================================
     CONTINUOUS LOGO ROTATION

     Nine logos x 2.2s = 19.8s per loop.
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

/* Smoothstep easing */

function smooth(value: number) {
  const progress = clamp(value);

  return progress * progress * (3 - 2 * progress);
}

/* Normalized animation phase */

function phase(progress: number, start: number, end: number) {
  return smooth((progress - start) / Math.max(0.00001, end - start));
}

/* Positive modulo for seamless rotation */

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

/* Save a layer's existing inline styles */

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

/* Restore a layer completely */

function restoreLayer(layer: LayerState) {
  layer.styles.forEach((style) => {
    restoreStyle(layer.element, style);
  });
}

/* Avoid unnecessary inline style writes */

function setStyle(element: HTMLElement, property: string, value: string) {
  if (element.style.getPropertyValue(property) !== value) {
    element.style.setProperty(property, value);
  }
}

/* Vertical layer movement */

function translateLayer(
  element: HTMLElement,
  distance: number,
  transitioning: boolean,
) {
  setStyle(element, "transform", `translate3d(0, ${distance.toFixed(5)}%, 0)`);

  setStyle(element, "will-change", transitioning ? "transform" : "auto");
}

/* Incoming content reveal */

function revealLayer(element: HTMLElement, progress: number, travel: number) {
  const value = clamp(progress);

  const distance = (1 - value) * travel;

  setStyle(element, "opacity", value.toFixed(5));

  setStyle(element, "transform", `translate3d(0, ${distance.toFixed(5)}%, 0)`);

  setStyle(
    element,
    "will-change",
    value > 0 && value < 1 ? "transform, opacity" : "auto",
  );
}

/* =========================================
   01 — LAYERED PARALLAX SCROLL REVEAL

   Called by about-motion.ts.

   Existing master controller remains
   responsible for physical page movement.

   This module controls individual layers
   inside Methodology and Trusted Clients.

   No independent ScrollTrigger.
   No additional wheel listeners.
========================================= */

export function initializeTrustedClientsReveal(section: HTMLElement) {
  const config = TRUSTED_CLIENTS_MOTION;

  /* =====================================
     OUTGOING METHODOLOGY SECTION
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
     INCOMING TRUSTED CLIENTS SECTION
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
     SAVE OUTGOING LAYER STYLES

     Existing Sequential Ink Reveal
     properties must remain untouched.
  ===================================== */

  const methodologyLayers: HTMLElement[] = [
    ...(methodologyHeader ? [methodologyHeader] : []),

    ...methodologySteps,

    ...(methodologyImage ? [methodologyImage] : []),
  ];

  const originalMethodologyLayers = methodologyLayers.map(saveLayer);

  /* =====================================
     SAVE INCOMING LAYER STYLES
  ===================================== */

  const clientLayers: HTMLElement[] = [
    ...(clientsHeader ? [clientsHeader] : []),

    ...(clientsDock ? [clientsDock] : []),

    ...(clientsDescription ? [clientsDescription] : []),
  ];

  const originalClientLayers = clientLayers.map(saveLayer);

  /* =====================================
     EXISTING SCROLL CONTROLLER VARIABLES

     Retained for compatibility with
     trustedClientsStyle.css.

     The previous overall card scale
     effect is now disabled.
  ===================================== */

  const originals = [
    saveStyle(section, "--trusted-content-reveal"),

    saveStyle(section, "--trusted-card-scale"),
  ];

  const originalActive = section.getAttribute("data-trusted-active");

  let destroyed = false;

  let outgoingLayersActive = false;

  let incomingLayersActive = false;

  let lastProgress = -1;

  /* =====================================
     RESTORE METHODOLOGY

     When reverse scrolling completes,
     the original six-stage composition
     is restored exactly.
  ===================================== */

  function restoreMethodologyLayers() {
    if (!outgoingLayersActive) {
      return;
    }

    outgoingLayersActive = false;

    originalMethodologyLayers.forEach(restoreLayer);
  }

  /* =====================================
     RESTORE TRUSTED CLIENTS

     Remove temporary transforms and
     opacity once the reveal completes.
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

     Methodology parent movement is
     controlled by about-motion.ts.

     Individual content layers receive
     additional independent movement.
  ===================================== */

  function renderMethodologyParallax(progress: number, travel: number) {
    if (progress <= 0) {
      restoreMethodologyLayers();

      return;
    }

    outgoingLayersActive = true;

    const parallax = config.parallax.methodology;

    const transitioning = progress > 0 && progress < 1;

    /* ===================================
       HEADING — FASTER MOVEMENT
    =================================== */

    if (methodologyHeader) {
      translateLayer(
        methodologyHeader,

        parallax.headingTravel * travel,

        transitioning,
      );
    }

    /* ===================================
       WORKFLOW STAGES

       Upper row travels faster.

       Lower row travels more slowly,
       remaining visually connected
       to the Trusted Clients section.
    =================================== */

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

    /* ===================================
       PHOTOGRAPH — SLOWER MOVEMENT

       Creates subtle visual depth.
    =================================== */

    if (methodologyImage) {
      translateLayer(
        methodologyImage,

        parallax.imageTravel * travel,

        transitioning,
      );
    }
  }

  /* =====================================
     INCOMING CLIENT CONTENT

     Header, logos and description
     reveal in separate phases.

     Logo rotation itself remains
     independent of this transition.
  ===================================== */

  function renderClientsParallax(progress: number) {
    if (progress >= 1) {
      restoreClientLayers();

      return;
    }

    incomingLayersActive = true;

    /* ===================================
       PHASE 01 — CLIENT HEADING
    =================================== */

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

    /* ===================================
       PHASE 02 — ROTATING LOGO STRIP
    =================================== */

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

    /* ===================================
       PHASE 03 — DESCRIPTION

       Subtle opacity reveal only.

       No extra scale or hover effect.
    =================================== */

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
     MAIN SCROLL RENDERER

     0 = Our Methodology
     1 = Trusted Clients

     Every frame is calculated directly
     from the master scroll progress.

     Forward and reverse transitions
     use exactly the same geometry.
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

    /* Avoid duplicate frame calculations */

    if (progress === lastProgress) {
      return travel;
    }

    /* ===================================
       DISABLE PREVIOUS SOFT SCALE EFFECT

       Incoming content is now animated
       individually instead.
    =================================== */

    setStyle(section, "--trusted-content-reveal", "1");

    setStyle(section, "--trusted-card-scale", "1");

    /* ===================================
       RENDER OUTGOING METHODOLOGY
    =================================== */

    renderMethodologyParallax(progress, travel);

    /* ===================================
       RENDER INCOMING TRUSTED CLIENTS
    =================================== */

    renderClientsParallax(progress);

    /* ===================================
       CAROUSEL ACTIVATION

       Continue rotating automatically
       once the client section is fully
       revealed.

       Pause while transitioning between
       Methodology and Trusted Clients.
    =================================== */

    const active = progress >= 1 ? "true" : "false";

    if (section.getAttribute("data-trusted-active") !== active) {
      section.setAttribute("data-trusted-active", active);
    }

    lastProgress = progress;

    /*
      Return eased physical travel.

      Existing about-motion.ts uses this
      value to move Methodology upwards
      and Trusted Clients into view.

      Section height remains 45vh.
    */

    return travel;
  }

  /* =====================================
     COMPLETE SCROLL REVEAL CLEANUP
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

  /* Initial animation state */

  render(0);

  return {
    render,
    destroy,
  };
}

/* =========================================
   02 — CONTINUOUS UNIFORM LOGO CAROUSEL

   Right-to-left infinite rotation.

   Every logo retains:
   - Original colour
   - White background
   - Identical dimensions

   No automatic magnification.
   No hover interactions.
   No automatic active-state colours.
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

  /* Three sequences are required */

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

  const initialOffset = Math.floor((clientCount - 1) / 2);

  const state = {
    offset: initialOffset,
  };

  /* =====================================
     FIXED LOGO MAGNIFICATION

     All logos remain at 1.0x.
  ===================================== */

  section.style.setProperty(
    "--trusted-max-scale",
    String(config.dock.magnification),
  );

  /* =====================================
     RESPONSIVE CAROUSEL MEASUREMENTS

     Desktop: 9 logos
     Tablet:  7 logos
     Mobile:  5 logos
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

    /* Maintain consistent tile spacing */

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
     UNIFORM CAROUSEL RENDERER

     Only horizontal position changes.

     Scale remains 1.
     Colour focus remains 0.

     This permanently disables the
     previous automatic hover effect.
  ===================================== */

  function renderCarousel() {
    if (destroyed || pitch <= 0 || reducedMotion.matches) {
      return;
    }

    const offset = wrap(state.offset, clientCount);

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

      /* Disable automatic magnification */

      setStyle(
        slot,

        "--dock-scale",

        "1",
      );

      /* Preserve original logo colours */

      setStyle(
        slot,

        "--dock-focus",

        "0",
      );

      /* Equal stacking order */

      setStyle(
        slot,

        "z-index",

        "1",
      );
    });
  }

  /* =====================================
     CONTINUOUS GSAP ROTATION

     A single linear infinite tween.

     No pointer events.
     No hover tweens.
     No ping-pong animation.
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
     ACTIVATE ANIMATED LAYOUT

     Maintain static fallback for
     reduced-motion accessibility.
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
     PLAYBACK CONTROLLER

     Pause while hidden.

     Resume from the exact previous
     rotation position.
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

  /*
    Retained for compatibility with
    the existing React component.

    Your pause button remains hidden
    through the existing CSS rule.
  */

  function setPaused(paused: boolean) {
    if (destroyed) return;

    manuallyPaused = paused;

    updatePlayback();
  }

  /* =====================================
     VIEWPORT VISIBILITY OBSERVER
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

  window.addEventListener(
    "resize",

    handleResize,

    {
      passive: true,

      signal: events.signal,
    },
  );

  /* =====================================
     MASTER SCROLL SYNCHRONIZATION

     No separate ScrollTrigger.

     Rotation starts when the
     Trusted Clients stop is active.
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

     Preserve the static logo layout
     for users who disable animations.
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

     React Strict Mode compatible.
     Hot reload compatible.
     Preloader lifecycle compatible.
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    /* Stop continuous GSAP animation */

    rotation.kill();

    /* Remove registered events */

    events.abort();

    /* Disconnect observers */

    visibilityObserver?.disconnect();

    resizeObserver?.disconnect();

    stateObserver.disconnect();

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
