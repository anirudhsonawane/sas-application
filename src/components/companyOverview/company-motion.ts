import gsap from "gsap";

/* =========================================
   COMPANY REVIEW 01

   FLOATING DOCUMENT REVEAL
   MASTER ANIMATION CONTROLS
========================================= */

export const COMPANY_MOTION = {
  forwardDuration: 2.6,
  reverseDuration: 2.6,

  /*
    Linear master progress.

    Individual animation stages have
    their own smooth GSAP easing.
  */

  ease: "none",

  canvas: {
    start: 0,
    end: 0.76,
    ease: "power3.inOut",
  },

  aboutExit: {
    start: 0,
    end: 0.72,
    ease: "power2.inOut",
  },

  gallery: {
    start: 0.08,
    end: 0.68,
    ease: "power2.out",
  },

  document: {
    start: 0.12,
    end: 0.9,
    ease: "power3.out",
  },

  heading: {
    start: 0.29,
    end: 0.86,
    ease: "power3.out",
  },

  details: {
    start: 0.64,
    end: 0.96,
    ease: "power2.out",
  },

  footer: {
    start: 0.72,
    end: 1,
    ease: "power2.out",
  },
};

/* =========================================
   TYPES
========================================= */

type MotionPhase = {
  start: number;
  end: number;
  ease: string;
};

/* =========================================
   UTILITIES
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function createPhase(config: MotionPhase) {
  const easing = gsap.parseEase(config.ease);

  return (progress: number) => {
    const normalized = clamp(
      (progress - config.start) / Math.max(0.00001, config.end - config.start),
    );

    return easing(normalized);
  };
}

/* =========================================
   INITIALIZE COMPANY REVIEW MOTION
========================================= */

export function initializeCompanyMotion(
  section: HTMLElement,
  aboutStage: HTMLElement,
) {
  const canvasPhase = createPhase(COMPANY_MOTION.canvas);
  const exitPhase = createPhase(COMPANY_MOTION.aboutExit);
  const galleryPhase = createPhase(COMPANY_MOTION.gallery);
  const documentPhase = createPhase(COMPANY_MOTION.document);
  const headingPhase = createPhase(COMPANY_MOTION.heading);
  const detailPhase = createPhase(COMPANY_MOTION.details);
  const footerPhase = createPhase(COMPANY_MOTION.footer);

  const properties = [
    "--company-gallery",
    "--company-document",
    "--company-heading",
    "--company-detail",
    "--company-footer",
  ];

  let destroyed = false;

  let previousProgress = -1;

  let previousMask = "inset(100% 0% 0% 0%)";

  /* =====================================
     RENDER FLOATING DOCUMENT REVEAL

     0 = Existing About Us
     1 = Company Review
  ===================================== */

  function render(value: number): string {
    const progress = clamp(value);

    if (destroyed) {
      return "none";
    }

    if (progress === previousProgress) {
      return previousMask;
    }

    previousProgress = progress;

    /* WHITE CANVAS REVEAL */

    const canvas = canvasPhase(progress);

    /* EXISTING ABOUT US EXIT */

    const aboutExit = exitPhase(progress);

    aboutStage.style.setProperty("--company-about-exit", aboutExit.toFixed(5));

    /* CERTIFICATION GALLERY */

    section.style.setProperty(
      "--company-gallery",
      galleryPhase(progress).toFixed(5),
    );

    /* FLOATING CERTIFICATE */

    section.style.setProperty(
      "--company-document",
      documentPhase(progress).toFixed(5),
    );

    /* MASKED TYPOGRAPHY REVEAL */

    section.style.setProperty(
      "--company-heading",
      headingPhase(progress).toFixed(5),
    );

    /* DESCRIPTION + STANDARD + VALIDITY */

    section.style.setProperty(
      "--company-detail",
      detailPhase(progress).toFixed(5),
    );

    /* FINAL FOOTER */

    section.style.setProperty(
      "--company-footer",
      footerPhase(progress).toFixed(5),
    );

    /* =================================
       VERTICAL CANVAS MASK
    ================================= */

    if (progress <= 0) {
      previousMask = "inset(100% 0% 0% 0%)";
    } else if (progress >= 1 || canvas >= 0.99999) {
      previousMask = "none";
    } else {
      const maskTop = (1 - canvas) * 100;

      previousMask = `inset(${maskTop.toFixed(4)}% 0% 0% 0%)`;
    }

    return previousMask;
  }

  /* INITIALIZE ALL ANIMATION STATES */

  render(0);

  /* =====================================
     ANIMATION CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) {
      return;
    }

    destroyed = true;

    properties.forEach((property) => {
      section.style.removeProperty(property);
    });

    aboutStage.style.removeProperty("--company-about-exit");
  }

  return {
    render,
    destroy,
  };
}
