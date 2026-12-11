import { initializeLandingMotion } from "./components/landing-pg/landing-motion";

/* ========================================
   AYUSH PHARMA & ENGINEERING

   KINETIC TYPOGRAPHY PRELOADER

   Background:
   Ocean Blue & Teal CSS Gradient
======================================== */

/* ========================================
   ASSET LOADING CONFIGURATION
======================================== */

const ASSET_TIMEOUT_MS = 2200;

/* ========================================
   PREPARE LANDING ASSETS

   The background is generated using CSS.

   Only the existing Surgena navbar font
   needs to be loaded before the intro.
======================================== */

async function prepareAssets() {
  let timeout;

  try {
    return await Promise.race([
      /* WAIT FOR NAVBAR FONT */

      document.fonts
        .load('400 32px "Surgena"')
        .then((fonts) => fonts.length > 0)
        .catch(() => false),

      /* PREVENT INDEFINITE LOADING */

      new Promise((resolve) => {
        timeout = setTimeout(() => resolve(false), ASSET_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

/* ========================================
   KINETIC PRELOADER CONTROLLER
======================================== */

export async function initializePreloader() {
  const html = document.documentElement;

  const website = document.getElementById("website");

  const loader = document.getElementById("preloader");

  const page = document.querySelector(".landing-page");

  /* ======================================
     PREVENT DUPLICATE INITIALIZATION
  ====================================== */

  if (!html.classList.contains("is-loading")) {
    return;
  }

  let motion;

  let completed = false;

  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ======================================
     COMPLETE INTRO

     Restore interaction and trigger
     existing downstream scroll animations.
  ====================================== */

  const finish = (announce = true) => {
    if (completed) {
      return;
    }

    completed = true;

    /* Clean up the intro GSAP timeline. */

    motion?.dispose();

    /* Remove emergency fallback. */

    clearTimeout(window.__loaderFallback);

    /* ====================================
       REMOVE TEMPORARY EVENT LISTENERS
    ==================================== */

    window.removeEventListener("resize", onResize);

    window.removeEventListener("keydown", onKeydown);

    window.removeEventListener("intro:complete", onFallback);

    document.removeEventListener("visibilitychange", onVisibility);

    preference.removeEventListener("change", onPreference);

    /* ====================================
       RESTORE NORMAL WEBSITE STATE
    ==================================== */

    html.classList.remove("is-loading", "is-kinetic-ready");

    if (loader) {
      loader.hidden = true;
    }

    if (website) {
      website.inert = false;
    }

    /* ====================================
       ANNOUNCE INTRO COMPLETION

       Required by existing navbar,
       About Us and scroll controllers.
    ==================================== */

    if (announce) {
      window.dispatchEvent(new CustomEvent("intro:complete"));
    }
  };

  /* ======================================
     SAFETY HANDLERS
  ====================================== */

  const onResize = () => {
    finish();
  };

  /* ESCAPE KEY — SKIP INTRO */

  const onKeydown = (event) => {
    if (event.key === "Escape") {
      finish();
    }
  };

  /* EMERGENCY FALLBACK */

  const onFallback = () => {
    finish(false);
  };

  /* TAB VISIBILITY CHANGE */

  const onVisibility = () => {
    if (document.hidden) {
      finish();
    }
  };

  /* ACCESSIBILITY PREFERENCE CHANGE */

  const onPreference = () => {
    if (preference.matches) {
      finish();
    }
  };

  /* ======================================
     REGISTER FALLBACK LISTENERS
  ====================================== */

  window.addEventListener("intro:complete", onFallback);

  window.addEventListener("keydown", onKeydown);

  /* ======================================
     INTRO SKIP CONDITIONS

     Respect reduced motion,
     deep links and restored scroll states.
  ====================================== */

  if (
    !page ||
    !website ||
    preference.matches ||
    document.hidden ||
    (location.hash && location.hash !== "#home") ||
    window.scrollY > 1
  ) {
    finish();

    return;
  }

  /* ======================================
     PREPARE REQUIRED ASSETS

     No background image loading.
     No canvas initialization.
  ====================================== */

  const ready = await prepareAssets();

  if (completed) {
    return;
  }

  /* ======================================
     VERIFY INTRO CAN START
  ====================================== */

  if (!ready || preference.matches || document.hidden || window.scrollY > 1) {
    finish();

    return;
  }

  /* ======================================
     INITIALIZE KINETIC TYPOGRAPHY
  ====================================== */

  try {
    motion = initializeLandingMotion(page, () => finish());

    /* ====================================
       REVEAL THE ACTUAL HOMEPAGE

       Both backgrounds use the same
       --ap-hero-background CSS variable.

       This prevents a colour change
       during the intro transition.
    ==================================== */

    html.classList.add("is-kinetic-ready");

    /* ====================================
       REGISTER SAFETY LISTENERS
    ==================================== */

    window.addEventListener("resize", onResize, {
      passive: true,
    });

    document.addEventListener("visibilitychange", onVisibility);

    preference.addEventListener("change", onPreference);

    /* ====================================
       PLAY THE EXISTING GSAP TIMELINE
    ==================================== */

    motion.play();
  } catch (error) {
    finish();

    console.error("Kinetic intro skipped:", error);
  }
}
