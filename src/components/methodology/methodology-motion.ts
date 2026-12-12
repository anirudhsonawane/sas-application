/* =========================================
   AYUSH PHARMA & ENGINEERING

   OUR METHODOLOGY
   EDITORIAL PAPER STACK MOTION
========================================= */

/* =========================================
   EXISTING ENTRANCE TIMINGS

   Founder Profile -> Our Methodology
========================================= */

export const METHODOLOGY_MOTION = {
  forwardDuration: 1.8,

  reverseDuration: 1.8,

  ease: "none",

  founder: {
    start: 0,
    end: 0.36,
  },

  canvas: {
    start: 0.16,
    end: 0.48,
  },

  heading: {
    start: 0.13,
    end: 0.55,
  },

  signature: {
    start: 0.35,
    end: 0.75,
  },

  paper: {
    start: 0.35,
    end: 0.92,
  },

  /* =======================================
     PAPER STACK ANIMATION CONTROLS
  ======================================= */

  stack: {
    maximumDepth: 4,

    scalePerLayer: 0.025,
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

function smooth(value: number) {
  const progress = clamp(value);

  return progress * progress * (3 - 2 * progress);
}

function phase(progress: number, start: number, end: number) {
  if (progress >= 1) return 1;

  if (progress <= 0) return 0;

  return smooth((progress - start) / Math.max(0.00001, end - start));
}

/* =========================================
   INITIALIZE METHODOLOGY MOTION
========================================= */

export function initializeMethodologyMotion(
  section: HTMLElement,
  founder: HTMLElement,
) {
  const config = METHODOLOGY_MOTION;

  const cards = Array.from(
    section.querySelectorAll<HTMLElement>(".methodology-step"),
  );

  const indexItems = Array.from(
    section.querySelectorAll<HTMLElement>(".methodology-index-item"),
  );

  const counter = section.querySelector<HTMLElement>(
    "[data-methodology-counter]",
  );

  const originalCounter = counter?.textContent ?? "";

  const originalIndexAttributes = indexItems.map((item) => ({
    current: item.getAttribute("aria-current"),

    completed: item.getAttribute("data-completed"),
  }));

  const originals = new Map<HTMLElement, Map<string, SavedStyle>>();

  const originalFounderExitAttribute = founder.getAttribute(
    "data-methodology-exit",
  );

  let destroyed = false;

  let lastProgress = -1;

  let lastActiveIndex = -1;

  /* =======================================
     SAFE INLINE STYLE MANAGEMENT
  ======================================= */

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

  /* =======================================
     RESTORE FOUNDER EXIT ATTRIBUTE
  ======================================= */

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

  /* =======================================
     EXISTING SECTION ENTRANCE

     0 = Founder Profile
     1 = Our Methodology
  ======================================= */

  function render(value: number) {
    const progress = clamp(value);

    if (destroyed) return progress;

    const isTransitioning = progress > 0 && progress < 1;

    /* FOUNDER PROFILE EXIT */

    const founderExit = phase(
      progress,
      config.founder.start,
      config.founder.end,
    );

    if (isTransitioning) {
      set(founder, "--methodology-founder-exit", String(founderExit));

      founder.setAttribute("data-methodology-exit", "");
    } else {
      restoreFounderAttribute();

      set(founder, "--methodology-founder-exit", "0");
    }

    /* EDITORIAL HEADING */

    const heading = phase(progress, config.heading.start, config.heading.end);

    set(section, "--methodology-heading-reveal", String(heading));

    /* SIGNATURE AND PROCESS INDEX */

    const signature = phase(
      progress,
      config.signature.start,
      config.signature.end,
    );

    set(section, "--methodology-signature-reveal", String(signature));

    /* PAPER DECK REVEAL */

    const paper = phase(progress, config.paper.start, config.paper.end);

    set(section, "--methodology-paper-reveal", String(paper));

    /* RETURN CANVAS OPACITY
       TO THE MASTER CONTROLLER */

    return phase(progress, config.canvas.start, config.canvas.end);
  }

  /* =======================================
     UPDATE ACTIVE METHODOLOGY STAGE
  ======================================= */

  function updateActiveIndex(activeIndex: number) {
    if (activeIndex === lastActiveIndex) {
      return;
    }

    lastActiveIndex = activeIndex;

    indexItems.forEach((item, index) => {
      if (index === activeIndex) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }

      item.setAttribute("data-completed", String(index < activeIndex));
    });

    if (counter) {
      counter.textContent = String(activeIndex + 1).padStart(2, "0");
    }
  }

  /* =======================================
     CONTINUOUS PAPER STACK RENDERER

     Progress is controlled entirely
     by the user's scroll position.

     0.00 = Paper 01
     0.20 = Paper 02
     0.40 = Paper 03
     0.60 = Paper 04
     0.80 = Paper 05
     1.00 = Paper 06
  ======================================= */

  function renderStack(value: number) {
    if (destroyed || cards.length === 0) {
      return;
    }

    const progress = clamp(value);

    if (progress === lastProgress) {
      return;
    }

    lastProgress = progress;

    const position = progress * Math.max(0, cards.length - 1);

    const activeIndex = Math.min(cards.length - 1, Math.round(position));

    /* PROGRESS BAR */

    set(section, "--methodology-stack-progress", progress.toFixed(5));

    /* INDIVIDUAL CARD GEOMETRY */

    cards.forEach((card, index) => {
      /*
        Incoming paper travels vertically
        from below the viewport.
      */

      const incoming = clamp(index - position);

      /*
        Previous papers remain behind
        the currently active paper.
      */

      const depth = Math.min(
        config.stack.maximumDepth,

        Math.max(0, position - index),
      );

      const scale = 1 - depth * config.stack.scalePerLayer;

      /*
        Only the next incoming card and
        already stacked cards are visible.
      */

      const visible = index <= Math.ceil(position);

      set(card, "--paper-z", String(index + 1));

      set(card, "--paper-incoming", incoming.toFixed(5));

      set(card, "--paper-depth", depth.toFixed(5));

      set(card, "--paper-scale", scale.toFixed(5));

      set(card, "--paper-visibility", visible ? "visible" : "hidden");
    });

    updateActiveIndex(activeIndex);
  }

  /* =======================================
     COMPLETE CLEANUP
  ======================================= */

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

    indexItems.forEach((item, index) => {
      const saved = originalIndexAttributes[index];

      if (saved.current === null) {
        item.removeAttribute("aria-current");
      } else {
        item.setAttribute("aria-current", saved.current);
      }

      if (saved.completed === null) {
        item.removeAttribute("data-completed");
      } else {
        item.setAttribute("data-completed", saved.completed);
      }
    });

    if (counter) {
      counter.textContent = originalCounter;
    }
  }

  /* INITIAL STATES */

  render(0);

  renderStack(0);

  return {
    render,

    renderStack,

    destroy,
  };
}
