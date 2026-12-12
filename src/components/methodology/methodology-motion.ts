/* =========================================
   AYUSH — METHODOLOGY MOTION

   SEQUENTIAL INK REVEAL
========================================= */

export const METHODOLOGY_MOTION = {
  /* Forward and reverse transition */

  forwardDuration: 1.8,
  reverseDuration: 1.8,

  /*
    Linear master progress.

    Individual animation phases apply
    their own smoothstep easing.
  */

  ease: "none",

  /* Founder portrait and text exit */

  founder: {
    start: 0,
    end: 0.36,
  },

  /* Incoming methodology canvas */

  canvas: {
    start: 0.16,
    end: 0.48,
  },

  /* Main methodology heading */

  heading: {
    start: 0.13,
    end: 0.55,
  },

  /* Sequential number reveal */

  numbers: {
    start: 0.23,

    duration: 0.28,

    stagger: 0.09,
  },

  /* Descriptions follow their numbers */

  copy: {
    delay: 0.08,

    duration: 0.28,
  },

  /* Left editorial signature */

  signature: {
    start: 0.35,
    end: 0.75,
  },

  /* Vertical photograph */

  image: {
    start: 0.35,
    end: 0.92,
  },
};

/* =========================================
   TYPES
========================================= */

type SavedStyle = {
  value: string;
  priority: string;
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
  if (progress >= 1) return 1;

  if (progress <= 0) return 0;

  return smooth((progress - start) / Math.max(0.00001, end - start));
}

/* =========================================
   INITIALIZE METHODOLOGY MOTION

   section = Our Methodology
   founder = Existing shared founder panel
========================================= */

export function initializeMethodologyMotion(
  section: HTMLElement,
  founder: HTMLElement,
) {
  const config = METHODOLOGY_MOTION;

  const steps = Array.from(
    section.querySelectorAll<HTMLElement>(".methodology-step"),
  );

  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  const originalFounderExitAttribute = founder.getAttribute(
    "data-methodology-exit",
  );

  let destroyed = false;

  /* =====================================
     INLINE STYLE MANAGEMENT

     Preserve properties already owned
     by the existing animation modules.
  ===================================== */

  function set(element: HTMLElement, property: string, value: string) {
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

    if (element.style.getPropertyValue(property) !== value) {
      element.style.setProperty(property, value);
    }
  }

  /* =====================================
     FOUNDER EXIT ATTRIBUTE RESTORATION
  ===================================== */

  function restoreFounderAttribute() {
    if (originalFounderExitAttribute === null) {
      founder.removeAttribute("data-methodology-exit");
    } else {
      founder.setAttribute(
        "data-methodology-exit",
        originalFounderExitAttribute,
      );
    }
  }

  /* =====================================
     MAIN PROGRESS RENDERER

     0 = Founder Profile
     1 = Our Methodology

     Every visual state is calculated
     directly from current progress.

     This makes the complete animation
     reversible without restarting it.
  ===================================== */

  function render(value: number) {
    const progress = clamp(value);

    if (destroyed) {
      return progress;
    }

    /* ===================================
       01 — FOUNDER PROFILE EXIT
    =================================== */

    const isTransitioning = progress > 0 && progress < 1;

    const founderExit = phase(
      progress,
      config.founder.start,
      config.founder.end,
    );

    if (isTransitioning) {
      set(founder, "--methodology-founder-exit", String(founderExit));

      founder.setAttribute("data-methodology-exit", "");
    } else {
      /*
        Remove exit styling outside this
        transition. The founder's original
        animations take full control again.
      */

      restoreFounderAttribute();

      set(founder, "--methodology-founder-exit", "0");
    }

    /* ===================================
       02 — METHODOLOGY HEADING
    =================================== */

    const heading = phase(progress, config.heading.start, config.heading.end);

    set(section, "--methodology-heading-reveal", String(heading));

    /* ===================================
       03 — SEQUENTIAL NUMBER REVEAL

       0.090 × 1.8s = 162ms stagger
    =================================== */

    /*
      Keep the final number within the
      normalized animation duration even
      if the stagger is customised.
    */

    const maxStagger =
      steps.length > 1
        ? Math.max(0, (0.96 - config.numbers.start) / (steps.length - 1))
        : 0;

    const stagger = Math.max(0, Math.min(config.numbers.stagger, maxStagger));

    steps.forEach((step, index) => {
      const start = config.numbers.start + index * stagger;

      const end = Math.min(0.98, start + config.numbers.duration);

      const numberReveal = phase(progress, start, end);

      set(step, "--methodology-number-reveal", String(numberReveal));

      /* ===============================
         04 — STEP DESCRIPTION REVEAL
      =============================== */

      const copyStart = Math.min(0.98, start + config.copy.delay);

      const copyEnd = Math.min(1, copyStart + config.copy.duration);

      const copyReveal = phase(progress, copyStart, copyEnd);

      set(step, "--methodology-copy-reveal", String(copyReveal));
    });

    /* ===================================
       05 — EDITORIAL SIGNATURE
    =================================== */

    const signature = phase(
      progress,
      config.signature.start,
      config.signature.end,
    );

    set(section, "--methodology-signature-reveal", String(signature));

    /* ===================================
       06 — VERTICAL IMAGE REVEAL
    =================================== */

    const image = phase(progress, config.image.start, config.image.end);

    set(section, "--methodology-image-reveal", String(image));

    /* ===================================
       07 — CANVAS CROSSFADE

       Return opacity to master controller.

       The founder canvas remains visible
       underneath during the transition.
    =================================== */

    return phase(progress, config.canvas.start, config.canvas.end);
  }

  /* =====================================
     COMPLETE CLEANUP
  ===================================== */

  function destroy() {
    if (destroyed) return;

    destroyed = true;

    restoreFounderAttribute();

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

  /* Initial animation state */

  render(0);

  return {
    render,
    destroy,
  };
}
