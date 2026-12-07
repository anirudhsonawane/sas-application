import gsap from "gsap";

/* =========================================
   FOUNDER — MASTER ANIMATION CONTROLS
========================================= */

export const FOUNDER_MOTION = {
  forwardDuration: 2.6,
  reverseDuration: 2.6,
  ease: "power3.inOut",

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
   INITIAL ANIMATION STATES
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
   INITIALIZE FOUNDER MOTION
========================================= */

export function initializeFounderMotion(section: HTMLElement) {
  const coverElement = section.querySelector<HTMLElement>(".founder-cover");

  const profileElement = section.querySelector<HTMLElement>(".founder-profile");

  /* =====================================
     TYPESCRIPT NULL SAFETY FIX
  ===================================== */

  if (!coverElement || !profileElement) {
    console.warn("AYUSH: Founder animation elements are missing.");

    return {
      render: (_progress: number) => {},
      destroy: () => {},
    };
  }

  /*
    Explicit non-null references.

    TypeScript now recognizes both elements
    as HTMLElement inside nested functions.
  */

  const cover: HTMLElement = coverElement;
  const profile: HTMLElement = profileElement;

  const initialCoverAria = cover.getAttribute("aria-hidden");

  const initialProfileAria = profile.getAttribute("aria-hidden");

  /* =====================================
     SET INITIAL STATES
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
     09 — DIVIDER AND FINAL DETAILS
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
     MASTER SCROLL SYNCHRONIZATION

     0 = Founder introduction
     1 = Founder profile

     Fully reversible.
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
     COMPLETE CLEANUP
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

    /* Restore original cover accessibility */

    if (initialCoverAria === null) {
      cover.removeAttribute("aria-hidden");
    } else {
      cover.setAttribute("aria-hidden", initialCoverAria);
    }

    /* Restore original profile accessibility */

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
