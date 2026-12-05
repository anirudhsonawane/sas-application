import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

import Home from "./app/page";

import { initializeLandingMotion } from "./components/landing-pg/landing-motion";

import { initializePreloader } from "./preloader.js";

/* ========================================
   DOM ELEMENTS
======================================== */

const rootElement = document.getElementById("root");

const website = document.getElementById("website");

const preloader = document.getElementById("preloader");

/* ========================================
   REACT INITIALIZATION
======================================== */

if (!rootElement) {
  throw new Error("React root element not found.");
}

const reactRoot = createRoot(rootElement);

/* ========================================
   MOUNT THE ACTUAL HOMEPAGE
======================================== */

flushSync(() => {
  reactRoot.render(<Home />);
});

/* ========================================
   INITIALIZE LANDING PAGE ANIMATIONS

   Prepare all animated elements before
   starting the preloader.
======================================== */

try {
  initializeLandingMotion(rootElement);
} catch (error) {
  console.error("Landing animation initialization failed:", error);
}

/* ========================================
   EMERGENCY HOMEPAGE REVEAL
======================================== */

function revealHomepage() {
  clearTimeout(window.__loaderFallback);

  document.documentElement.classList.remove(
    "is-loading",
    "is-revealing",
    "is-live-preview",
  );

  if (preloader) {
    preloader.style.opacity = "0";
    preloader.hidden = true;
  }

  if (website) {
    website.inert = false;
  }

  window.dispatchEvent(new CustomEvent("intro:complete"));
}

/* ========================================
   START EXISTING AYUSH PRELOADER
======================================== */

initializePreloader().catch((error) => {
  console.error("Preloader initialization failed:", error);

  revealHomepage();
});
