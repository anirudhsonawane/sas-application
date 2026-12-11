import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";

import Home from "./app/page";

import { initializePreloader } from "./preloader.js";

/* ========================================
   REACT INITIALIZATION
======================================== */

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("React root element not found.");
}

const reactRoot = createRoot(rootElement);

/* ========================================
   MOUNT THE ACTUAL WEBSITE

   The real homepage must exist before
   GSAP calculates the wordmark position.
======================================== */

flushSync(() => {
  reactRoot.render(<Home />);
});

/* ========================================
   INITIALIZE KINETIC PRELOADER
======================================== */

initializePreloader().catch((error) => {
  console.error("Kinetic intro initialization failed:", error);

  /* Prevent duplicate completion events. */

  if (!document.documentElement.classList.contains("is-loading")) {
    return;
  }

  /* Emergency homepage reveal. */

  clearTimeout(window.__loaderFallback);

  document.documentElement.classList.remove("is-loading", "is-kinetic-ready");

  const loader = document.getElementById("preloader");
  const website = document.getElementById("website");

  if (loader) {
    loader.hidden = true;
  }

  if (website) {
    website.inert = false;
  }

  /* Start existing scroll and About Us animations. */

  window.dispatchEvent(new CustomEvent("intro:complete"));
});
