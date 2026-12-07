import gsap from "gsap";

/* =========================================
   FOUNDER — MASTER ANIMATION CONTROLS
========================================= */

export const FOUNDER_MOTION = {
  /* Existing Shared Portrait Transition */

  forwardDuration: 2.6,
  reverseDuration: 2.6,
  ease: "power3.inOut",

  /* =====================================
     NEW — CINEMATIC PORTRAIT APERTURE
     About Us -> Founder Introduction
  ===================================== */

  entrance: {
    forwardDuration: 2.0,
    reverseDuration: 2.0,
    ease: "power3.inOut",

    apertureEnd: 0.8,

    textStart: 0.28,
    textEnd: 0.94,

    detailsStart: 0.48,

    portraitEnd: 0.94,
    portraitScale: 1.12,

    aboutScale: 0.955,
    aboutOpacity: 0.75,
  },

  /* Existing portrait movement */

  portrait: {
    start: 0.02,
    duration: 0.86,
    ease: "sine.inOut",
  },

  typography: {
    start: 0,
    duration: 0.42,
    ease: "power2.inOut",
  },

  canvas: {
    start: 0.12,
    duration: 0.62,
    ease: "sine.inOut",
  },

  panel: {
    start: 0.44,
    duration: 0.41,
    ease: "power2.out",
  },

  content: {
    ease: "power2.out",
  },
};

/* =========================================
   EXISTING SHARED PORTRAIT STATES
========================================= */

const INITIAL_STATE = {
  "--founder-travel": 0,
  "--founder-out": 0,
  "--founder-wipe": 0,
  "--founder-panel": 0,
  "--founder-role": 0,
  "--founder-title": 0,
  "--founder-message": 0,
  "--founder-body": 0,
  "--founder-detail": 0,
};

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

/* =========================================
   NEW — CINEMATIC PORTRAIT APERTURE

   Independent entrance animation.

   No additional ScrollTrigger.
   No additional wheel event listener.
   No changes to Shared Portrait geometry.
========================================= */

export function initializeFounderEntrance(
  section: HTMLElement,
  aboutStage: HTMLElement,
) {
  const config = FOUNDER_MOTION.entrance;

  const aboutContent = aboutStage.querySelector<HTMLElement>(".about-content");

  const aboutSignature = aboutStage.querySelector<HTMLElement>(
    ".about-company-signature",
  );

  const portrait = section.querySelector<HTMLElement>(
    ".founder-portrait-image",
  );

  const leftTitle = section.querySelector<HTMLElement>(".founder-cover-about");

  const rightTitle = section.querySelector<HTMLElement>(".founder-cover-title");

  const leftBand = section.querySelector<HTMLElement>(
    ".founder-cover-band-left",
  );

  const rightBand = section.querySelector<HTMLElement>(
    ".founder-cover-band-right",
  );

  const details = section.querySelectorAll<HTMLElement>(
    ".founder-cover-header, .founder-cover-index, .founder-cover-circles-right",
  );

  /* =====================================
     INLINE STYLE MANAGEMENT

     Only store the properties controlled
     by this entrance animation.

     Restore them when the transition ends.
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

  function set(element: HTMLElement | null, property: string, value: string) {
    if (!element) {
      return;
    }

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

    element.style.setProperty(property, value);
  }

  /* =====================================
     RESTORE ORIGINAL CSS
  ===================================== */

  function restore() {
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

  /* =====================================
     SMOOTH CINEMATIC INTERPOLATION
  ===================================== */

  function range(value: number, start: number, end: number) {
    const x = clamp((value - start) / Math.max(0.00001, end - start));

    return x * x * x * (x * (6 * x - 15) + 10);
  }

  /* =====================================
     RENDER APERTURE TRANSITION

     0 = About Us
     1 = Founder Introduction
  ===================================== */

  function render(value: number): string {
    const p = clamp(value);

    /*
      Restore the original CSS at both
      endpoints.

      This prevents conflicts with the
      existing Shared Portrait Transition.
    */

    if (destroyed || p >= 1 || p <= 0) {
      restore();

      return p <= 0 ? "inset(0 50% 0 50%)" : "none";
    }

    /* ===================================
       01 — APERTURE OPENING
    =================================== */

    const opening = range(p, 0, config.apertureEnd);

    /* ===================================
       02 — OVERSIZED TYPOGRAPHY
    =================================== */

    const text = range(p, config.textStart, config.textEnd);

    /* ===================================
       03 — GRADIENT BANDS + DETAILS
    =================================== */

    const detail = range(p, config.detailsStart, 1);

    /* ===================================
       04 — CINEMATIC PORTRAIT ZOOM
    =================================== */

    const zoom = range(p, 0, config.portraitEnd);

    /* ===================================
       05 — ABOUT US CONTENT EXIT
    =================================== */

    const exit = range(p, 0, 0.72);

    const aboutOpacity = 1 - (1 - config.aboutOpacity) * exit;

    /*
      Only move the About Us content.

      The background video remains
      full-screen, preventing exposed
      edges or background flashes.
    */

    set(aboutContent, "transform-origin", "center center");

    set(
      aboutContent,
      "transform",
      `scale(${1 - (1 - config.aboutScale) * exit})`,
    );

    set(aboutContent, "opacity", String(aboutOpacity));

    set(aboutSignature, "opacity", String(aboutOpacity));

    /* ===================================
       PORTRAIT REVEAL
    =================================== */

    set(portrait, "transform-origin", "center bottom");

    set(
      portrait,
      "transform",
      `scale(${1 + (config.portraitScale - 1) * (1 - zoom)})`,
    );

    /* ===================================
       LEFT AND RIGHT TITLE REVEAL
    =================================== */

    set(leftTitle, "opacity", String(text));

    set(rightTitle, "opacity", String(text));

    set(leftTitle, "transform", `translate3d(${(1 - text) * -19}%, 0, 0)`);

    set(rightTitle, "transform", `translate3d(${(1 - text) * 19}%, 0, 0)`);

    /* ===================================
       GRADIENT BAND REVEAL
    =================================== */

    set(leftBand, "opacity", String(detail));

    set(rightBand, "opacity", String(detail));

    set(leftBand, "transform", `translate3d(${(1 - detail) * -18}%, 0, 0)`);

    set(rightBand, "transform", `translate3d(${(1 - detail) * 18}%, 0, 0)`);

    /* ===================================
       HEADER + MICRO DETAILS
    =================================== */

    details.forEach((element) => {
      set(element, "opacity", String(detail));
    });

    /* ===================================
       CENTER-OUT APERTURE MASK

       Opens simultaneously towards
       both sides of the viewport.
    =================================== */

    const side = ((1 - opening) * 50).toFixed(4);

    return `inset(0 ${side}% 0 ${side}%)`;
  }

  /* =====================================
     APERTURE CLEANUP
  ===================================== */

  function destroy() {
    destroyed = true;

    restore();
  }

  return {
    render,
    destroy,
  };
}

/* =========================================
   EXISTING SHARED PORTRAIT TRANSITION

   Founder Introduction -> Founder Profile

   Existing timing and choreography retained.
========================================= */

export function initializeFounderMotion(section: HTMLElement) {
  const coverElement = section.querySelector<HTMLElement>(".founder-cover");

  const profileElement = section.querySelector<HTMLElement>(".founder-profile");

  /* TypeScript null safety */

  if (!coverElement || !profileElement) {
    console.warn("AYUSH: Founder animation elements are missing.");

    return {
      render: (_progress: number) => {},
      destroy: () => {},
    };
  }

  const cover: HTMLElement = coverElement;
  const profile: HTMLElement = profileElement;

  const initialCoverAria = cover.getAttribute("aria-hidden");

  const initialProfileAria = profile.getAttribute("aria-hidden");

  /* =====================================
     INITIAL STATES
  ===================================== */

  gsap.set(section, INITIAL_STATE);

  const timeline = gsap.timeline({
    paused: true,

    defaults: {
      ease: "none",
    },
  });

  /* =====================================
     01 — TYPOGRAPHY RETRACTION
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-out": 1,

      duration: FOUNDER_MOTION.typography.duration,

      ease: FOUNDER_MOTION.typography.ease,
    },
    FOUNDER_MOTION.typography.start,
  );

  /* =====================================
     02 — SHARED PORTRAIT MOVEMENT
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-travel": 1,

      duration: FOUNDER_MOTION.portrait.duration,

      ease: FOUNDER_MOTION.portrait.ease,
    },
    FOUNDER_MOTION.portrait.start,
  );

  /* =====================================
     03 — WHITE CANVAS REVEAL
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-wipe": 1,

      duration: FOUNDER_MOTION.canvas.duration,

      ease: FOUNDER_MOTION.canvas.ease,
    },
    FOUNDER_MOTION.canvas.start,
  );

  /* =====================================
     04 — PORTRAIT BACKDROP
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-panel": 1,

      duration: FOUNDER_MOTION.panel.duration,

      ease: FOUNDER_MOTION.panel.ease,
    },
    FOUNDER_MOTION.panel.start,
  );

  /* =====================================
     05 — FOUNDER DESIGNATION
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-role": 1,

      duration: 0.28,

      ease: FOUNDER_MOTION.content.ease,
    },
    0.38,
  );

  /* =====================================
     06 — FOUNDER TITLE
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-title": 1,

      duration: 0.34,

      ease: FOUNDER_MOTION.content.ease,
    },
    0.42,
  );

  /* =====================================
     07 — FOUNDER STATEMENT
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-message": 1,

      duration: 0.35,

      ease: FOUNDER_MOTION.content.ease,
    },
    0.5,
  );

  /* =====================================
     08 — DESCRIPTION REVEAL
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-body": 1,

      duration: 0.35,

      ease: FOUNDER_MOTION.content.ease,
    },
    0.56,
  );

  /* =====================================
     09 — DIVIDER + FINAL DETAILS
  ===================================== */

  timeline.to(
    section,
    {
      "--founder-detail": 1,

      duration: 0.25,

      ease: FOUNDER_MOTION.content.ease,
    },
    0.75,
  );

  /* =====================================
     SHARED PORTRAIT SYNCHRONIZATION
  ===================================== */

  let previousView = "";
  let previousProgress = -1;
  let destroyed = false;

  function render(value: number) {
    if (destroyed) {
      return;
    }

    const progress = clamp(value);

    if (progress === previousProgress) {
      return;
    }

    previousProgress = progress;

    timeline.progress(progress).pause();

    const view =
      progress <= 0.00001
        ? "cover"
        : progress >= 0.99999
          ? "profile"
          : "transition";

    if (view !== previousView) {
      section.dataset.founderView = view;

      previousView = view;
    }

    /* ===================================
       ACCESSIBILITY SYNCHRONIZATION
    =================================== */

    const coverHidden = progress >= 0.5;

    const profileHidden = progress < 0.5;

    if (cover.getAttribute("aria-hidden") !== String(coverHidden)) {
      cover.setAttribute("aria-hidden", String(coverHidden));
    }

    if (profile.getAttribute("aria-hidden") !== String(profileHidden)) {
      profile.setAttribute("aria-hidden", String(profileHidden));
    }
  }

  render(0);

  /* =====================================
     SHARED PORTRAIT CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;

    timeline.kill();

    Object.keys(INITIAL_STATE).forEach((property) => {
      section.style.removeProperty(property);
    });

    section.removeAttribute("data-founder-view");

    if (initialCoverAria === null) {
      cover.removeAttribute("aria-hidden");
    } else {
      cover.setAttribute("aria-hidden", initialCoverAria);
    }

    if (initialProfileAria === null) {
      profile.removeAttribute("aria-hidden");
    } else {
      profile.setAttribute("aria-hidden", initialProfileAria);
    }
  }

  return {
    render,
    destroy,
  };
}
