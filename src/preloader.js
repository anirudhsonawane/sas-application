import { initializeLandingMotion } from "./components/landing-pg/landing-motion";

/* ========================================
   ASSET LOADING CONFIGURATION
======================================== */

const ASSET_TIMEOUT_MS = 2200;

/* ========================================
   PREPARE EXISTING HERO ASSETS

   Wait briefly for the background image
   and navbar font before starting.
======================================== */

async function prepareAssets() {
  const image = new Image();

  image.src = "/assets/images/boulevard-background.jpg";

  let timeout;

  try {
    return await Promise.race([
      Promise.all([image.decode(), document.fonts.load('400 32px "Surgena"')])
        .then(([, fonts]) => fonts.length > 0)
        .catch(() => false),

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

  if (!html.classList.contains("is-loading")) {
    return;
  }

  let motion;

  let completed = false;

  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ======================================
     COMPLETE INTRO

     Restore normal website interaction
     and activate subsequent animations.
  ====================================== */

  const finish = (announce = true) => {
    if (completed) return;

    completed = true;

    motion?.dispose();

    clearTimeout(window.__loaderFallback);

    /* Remove temporary listeners. */

    window.removeEventListener("resize", onResize);

    window.removeEventListener("keydown", onKeydown);

    window.removeEventListener("intro:complete", onFallback);

    document.removeEventListener("visibilitychange", onVisibility);

    preference.removeEventListener("change", onPreference);

    /* Restore actual website. */

    html.classList.remove("is-loading", "is-kinetic-ready");

    if (loader) {
      loader.hidden = true;
    }

    if (website) {
      website.inert = false;
    }

    /* Existing About Us and navbar controllers
       listen for this event. */

    if (announce) {
      window.dispatchEvent(new CustomEvent("intro:complete"));
    }
  };

  /* ======================================
     SAFETY HANDLERS
  ====================================== */

  const onResize = () => finish();

  const onKeydown = (event) => {
    if (event.key === "Escape") {
      finish();
    }
  };

  const onFallback = () => finish(false);

  const onVisibility = () => {
    if (document.hidden) {
      finish();
    }
  };

  const onPreference = () => {
    if (preference.matches) {
      finish();
    }
  };

  window.addEventListener("intro:complete", onFallback);

  window.addEventListener("keydown", onKeydown);

  /* ======================================
     SKIP CONDITIONS

     Respect accessibility settings,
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
     LOAD REQUIRED ASSETS
  ====================================== */

  const ready = await prepareAssets();

  if (completed) return;

  if (!ready || preference.matches || document.hidden || window.scrollY > 1) {
    finish();

    return;
  }

  /* ======================================
     START THE ACTUAL HOMEPAGE ANIMATION
  ====================================== */

  try {
    motion = initializeLandingMotion(page, finish);

    /* Reveal the already-prepared real homepage. */

    html.classList.add("is-kinetic-ready");

    window.addEventListener("resize", onResize, { passive: true });

    document.addEventListener("visibilitychange", onVisibility);

    preference.addEventListener("change", onPreference);

    motion.play();
  } catch (error) {
    finish();

    console.error("Kinetic intro skipped:", error);
  }
}
