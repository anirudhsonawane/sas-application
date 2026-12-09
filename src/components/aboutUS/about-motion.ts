import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

import {
  FOUNDER_MOTION,
  initializeFounderMotion,
  initializeFounderEntrance,
} from "./aboutFOUNDER/founder-motion";

import { initializeCompanyMotion } from "../companyOverview/company-motion";

import {
  ABOUT_CONTENT_MOTION,
  initializeAboutContentMotion,
} from "./about-content-motion";

import {
  SERVICES_MOTION,
  initializeServicesMotion,
  createBubbleMask,
} from "../services/services-motion";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* =========================================
   AYUSH — MASTER SCROLL CONTROLLER

   0 = Homepage
   1 = About Us 01
   2 = About Us 02
   3 = Our Services
   4 = Why Choose Us
   5 = Founder Introduction
   6 = Founder Profile
========================================= */

export const ABOUT_SCROLL_SEGMENTS = 6;

/* =========================================
   EXISTING ANIMATION CONTROLS
========================================= */

const ABOUT_MOTION = {
  scroll: {
    distance: 0.85,

    forwardDuration: 2.4,
    reverseDuration: 2.3,

    ease: "power2.inOut",

    wheelThreshold: 8,
    touchThreshold: 25,

    gestureIdleDelay: 220,
    settleDelay: 180,

    tolerance: 2,
    markers: false,
  },

  surface: {
    amplitude: 0.22,
    mobileAmplitude: 0.12,

    segments: 64,
    duration: 0.85,

    ease: "power1.inOut",
  },

  background: {
    initialScale: 1.1,
    initialY: 3,

    duration: 0.95,

    ease: "power2.out",
  },

  heading: {
    start: 0.48,
    duration: 0.435,

    ease: "power4.out",
  },

  signature: {
    start: 0.65,
    duration: 0.35,
    distance: 18,

    ease: "power3.out",
  },
};

/* =========================================
   NEW — STAGGERED CONTENT EXCHANGE

   Our Services -> Why Choose Us

   All animation phases are normalized
   between 0 and 1.

   Only this transition uses these controls.
========================================= */

export const CONTENT_EXCHANGE_MOTION = {
  forwardDuration: 1.2,
  reverseDuration: 1.2,

  /*
    The scroll tween uses linear progress.
    Individual animation phases apply
    their own smooth easing.
  */

  ease: "none",

  /* Services heading retracts upwards */

  heading: {
    start: 0,
    end: 0.4,

    travel: 15,
  },

  /* Five services retract sequentially */

  cards: {
    start: 0,

    duration: 0.38,
    stagger: 0.035,

    travel: 12,
  },

  /* Why Choose Us canvas crossfade */

  canvas: {
    start: 0.25,
    end: 0.78,
  },

  /*
    Remap the original company reveal.

    Preserves its sidebar, introduction,
    statistics stagger and number counters.
  */

  company: {
    start: 0.2,
    end: 1,
  },
};

/* =========================================
   TYPES
========================================= */

type AboutMotionElements = {
  section: HTMLElement;
  stage: HTMLElement;
  background: HTMLElement;
  headingWords: HTMLElement[];
  signature: HTMLElement;
};

type ScrollDirection = 1 | -1;

type TouchGesture = {
  startX: number;
  startY: number;
  consumed: boolean;
};

type SavedProperty = {
  property: string;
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

/* Individual animation phase */

function phase(progress: number, start: number, end: number) {
  return smooth((progress - start) / Math.max(0.00001, end - start));
}

/* Linear progress remapping */

function remap(progress: number, start: number, end: number) {
  return clamp((progress - start) / Math.max(0.00001, end - start));
}

/* Save existing inline CSS */

function saveProperties(
  element: HTMLElement,
  properties: string[],
): SavedProperty[] {
  return properties.map((property) => ({
    property,

    value: element.style.getPropertyValue(property),

    priority: element.style.getPropertyPriority(property),
  }));
}

/* Restore existing inline CSS */

function restoreProperties(element: HTMLElement, properties: SavedProperty[]) {
  properties.forEach(({ property, value, priority }) => {
    if (value) {
      element.style.setProperty(property, value, priority);
    } else {
      element.style.removeProperty(property);
    }
  });
}

/* =========================================
   INITIALIZE MASTER SCROLL CONTROLLER
========================================= */

export function initializeAboutMotion({
  section,
  stage,
  background,
  headingWords,
  signature,
}: AboutMotionElements) {
  const trackElement = section.closest<HTMLElement>(".ayush-cascade-track");

  const homepage = trackElement?.querySelector<HTMLElement>(".landing-page");

  const homeBackground = homepage?.querySelector<HTMLElement>(
    ".landing-background",
  );

  const homeContent = homepage?.querySelector<HTMLElement>(".landing-content");

  const servicesElement = section.querySelector<HTMLElement>(".services-stage");

  const companyElement =
    section.querySelector<HTMLElement>(".company-overview");

  const founderElement = section.querySelector<HTMLElement>(
    ".about-unit-two.founder-stage",
  );

  const headingElement =
    headingWords[0]?.closest<HTMLElement>(".about-heading");

  const expansion = stage.querySelector<HTMLElement>(".about-expansion");

  /* =====================================
     VALIDATE REQUIRED ELEMENTS
  ===================================== */

  if (
    !trackElement ||
    !homepage ||
    !homeBackground ||
    !homeContent ||
    !servicesElement ||
    !companyElement ||
    !founderElement ||
    !headingElement ||
    !expansion
  ) {
    console.warn("AYUSH: Required scroll animation elements are missing.");

    return () => {};
  }

  const track: HTMLElement = trackElement;

  const services: HTMLElement = servicesElement;

  const company: HTMLElement = companyElement;

  const founder: HTMLElement = founderElement;

  const heading: HTMLElement = headingElement;

  /* =====================================
     SERVICES EXCHANGE ELEMENTS
  ===================================== */

  const servicesHeader =
    services.querySelector<HTMLElement>(".services-header");

  const servicesTiles = Array.from(
    services.querySelectorAll<HTMLElement>(".services-tile"),
  );

  const exchangeElements: HTMLElement[] = [
    ...(servicesHeader ? [servicesHeader] : []),

    ...servicesTiles,
  ];

  /* =====================================
     PHYSICAL PANELS

     About Us 01 and 02 share a panel.
     Founder and Profile share a panel.
  ===================================== */

  const panels: HTMLElement[] = [stage, services, company, founder];

  const segmentCount = ABOUT_SCROLL_SEGMENTS;

  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const config = ABOUT_MOTION.scroll;

    const exchangeConfig = CONTENT_EXCHANGE_MOTION;

    const html = document.documentElement;

    let disposed = false;

    let master: ScrollTrigger | null = null;

    let recoveryFrame: number | null = null;

    let lastLogicalPosition = -1;

    let scrollTween: gsap.core.Tween | null = null;

    let wheelLocked = false;
    let wheelTravel = 0;

    let wheelDirection: ScrollDirection = 1;

    let wheelTimer: number | undefined;
    let settleTimer: number | undefined;

    let pointerHeld = false;

    let touchGesture: TouchGesture | null = null;

    let parallaxBackdropActive = false;

    let contentExchangeActive = false;

    const events = new AbortController();

    /* ===================================
         SAVE ORIGINAL HOMEPAGE STYLES
      =================================== */

    const homeLayers: HTMLElement[] = [homeBackground, homeContent];

    const originalHomeStyles = homeLayers.map((layer) =>
      saveProperties(layer, [
        "clip-path",
        "-webkit-clip-path",
        "visibility",
        "opacity",
        "will-change",
      ]),
    );

    /* ===================================
         SAVE ORIGINAL PANEL STYLES
      =================================== */

    const originalPanelStyles = panels.map((panel) =>
      saveProperties(panel, [
        "visibility",
        "transform",
        "transform-origin",
        "z-index",
        "box-shadow",
        "clip-path",
        "-webkit-clip-path",
        "will-change",
        "pointer-events",
        "opacity",
      ]),
    );

    const originalTrackStyles = saveProperties(track, [
      "--ayush-home-mask",
      "--ayush-scroll-length",
      "--ayush-curtain-length",
    ]);

    const originalSectionStyles = saveProperties(section, [
      "--about-parallax-backdrop",
      "background-color",
      "background-image",
    ]);

    /* ===================================
         SAVE CONTENT EXCHANGE STYLES

         The existing Services parallax
         module also controls transforms.

         These styles are restored before
         handing control back to that module.
      =================================== */

    const originalExchangeStyles = exchangeElements.map((element) =>
      saveProperties(element, ["opacity", "transform", "will-change"]),
    );

    const originalCompanyOpacity = saveProperties(company, ["opacity"]);

    const originalServicesInert = services.inert;

    const originalCovered = stage.hasAttribute("data-about-covered");

    /* ===================================
         SHARED STICKY SCROLL STRUCTURE
      =================================== */

    track.style.setProperty(
      "--ayush-scroll-length",
      `${config.distance * segmentCount * 100}svh`,
    );

    track.style.setProperty(
      "--ayush-curtain-length",
      `${config.distance * 100}svh`,
    );

    track.classList.add("ayush-cascade-ready");

    /* ===================================
         EXISTING VISUAL MODULES

         No new ScrollTrigger or
         independent wheel controller.
      =================================== */

    const aboutContentMotion = initializeAboutContentMotion(stage, heading);

    const servicesMotion = initializeServicesMotion(services);

    const companyMotion = initializeCompanyMotion(company);

    const founderMotion = initializeFounderMotion(founder);

    const founderEntrance = initializeFounderEntrance(founder, company);

    /* ===================================
         EDITORIAL PARALLAX BACKDROP

         Existing About Us -> Services
         transition remains unchanged.
      =================================== */

    function setParallaxBackdrop(active: boolean) {
      if (parallaxBackdropActive === active) {
        return;
      }

      parallaxBackdropActive = active;

      if (active) {
        section.style.setProperty("background-color", "#f5f4ef");

        section.style.setProperty("background-image", "none");

        section.style.setProperty("--about-parallax-backdrop", "#f5f4ef");
      } else {
        restoreProperties(section, originalSectionStyles);
      }
    }

    /* ===================================
         RESTORE EXCHANGE ELEMENTS

         Important for reverse scrolling.

         Prevents hidden cards, residual
         translations and incorrect opacity.
      =================================== */

    function restoreContentExchange() {
      if (!contentExchangeActive) {
        return;
      }

      contentExchangeActive = false;

      exchangeElements.forEach((element, index) => {
        restoreProperties(element, originalExchangeStyles[index]);
      });

      restoreProperties(company, originalCompanyOpacity);
    }

    /* ===================================
         NEW — STAGGERED CONTENT EXCHANGE

         0 = Our Services
         1 = Why Choose Us

         This renderer is deterministic.

         The same progress produces the
         same visual state in both scroll
         directions.
      =================================== */

    function renderContentExchange(value: number) {
      const progress = clamp(value);

      contentExchangeActive = true;

      /* =================================
           01 — RETRACT SERVICES HEADING
        ================================= */

      const headingProgress = phase(
        progress,
        exchangeConfig.heading.start,
        exchangeConfig.heading.end,
      );

      if (servicesHeader) {
        const headingY = -exchangeConfig.heading.travel * headingProgress;

        servicesHeader.style.opacity = String(1 - headingProgress);

        servicesHeader.style.transform = `translate3d(0, ${headingY.toFixed(4)}%, 0)`;

        servicesHeader.style.willChange = "transform, opacity";
      }

      /* =================================
           02 — STAGGERED TILE RETRACTION

           Each tile moves upwards from
           its existing mosaic position.

           No changes to tile dimensions,
           colours or hover layers.
        ================================= */

      servicesTiles.forEach((tile, index) => {
        const start =
          exchangeConfig.cards.start + index * exchangeConfig.cards.stagger;

        const end = start + exchangeConfig.cards.duration;

        const tileProgress = phase(progress, start, end);

        const tileY = -exchangeConfig.cards.travel * tileProgress;

        tile.style.opacity = String(1 - tileProgress);

        tile.style.transform = `translate3d(0, ${tileY.toFixed(4)}%, 0)`;

        tile.style.willChange = "transform, opacity";
      });

      /* =================================
           03 — INCOMING COMPANY CANVAS

           No curtain mask.

           The Why Choose Us background
           gradually replaces Services.
        ================================= */

      const canvasProgress = phase(
        progress,
        exchangeConfig.canvas.start,
        exchangeConfig.canvas.end,
      );

      company.style.opacity = String(canvasProgress);
    }

    /* ===================================
         MASTER PHYSICAL PANEL RENDERER

         Internal progress:

         0 = About Us 01
         1 = About Us 02
         2 = Our Services
         3 = Why Choose Us
         4 = Founder Introduction
         5 = Founder Profile
      =================================== */

    function renderVerticalReveal(value: number) {
      const progress = Math.max(0, Math.min(segmentCount - 1, value));

      /* =================================
           CALCULATE PHYSICAL PANEL POSITION

           0 = About Us
           1 = Our Services
           2 = Why Choose Us
           3 = Founder
        ================================= */

      const panelProgress = Math.max(0, Math.min(3, progress - 1));

      const lowerIndex = Math.min(panels.length - 2, Math.floor(panelProgress));

      const upperIndex = lowerIndex + 1;

      const revealProgress = clamp(panelProgress - lowerIndex);

      const atStart = revealProgress <= 0.00001;

      const atEnd = revealProgress >= 0.99999;

      /* =================================
           TRANSITION IDENTIFICATION
        ================================= */

      const isServicesParallax =
        lowerIndex === 0 && upperIndex === 1 && !atStart && !atEnd;

      const isContentExchange =
        lowerIndex === 1 && upperIndex === 2 && !atStart && !atEnd;

      const isFounderEntrance =
        lowerIndex === 2 && upperIndex === 3 && !atStart && !atEnd;

      /* =================================
           CLEAN UP PREVIOUS EXCHANGE

           Restore before Services motion
           renders the next frame.

           This avoids transform conflicts
           with Editorial Parallax.
        ================================= */

      if (!isContentExchange && contentExchangeActive) {
        restoreContentExchange();
      }

      /* =================================
           EXISTING ABOUT US TYPOGRAPHY
        ================================= */

      aboutContentMotion.render(clamp(progress));

      /* =================================
           EXISTING SERVICES PARALLAX

           About Us 02 -> Our Services

           Uses the original 2.0s animation.
        ================================= */

      const servicesProgress = clamp(progress - 1);

      const servicesParallax = servicesMotion.render(servicesProgress);

      /* =================================
           NEW CONTENT EXCHANGE PROGRESS

           Services -> Why Choose Us
        ================================= */

      const exchangeProgress = clamp(progress - 2);

      /*
          Keep the original company motion,
          but delay its starting point so
          the Services cards have time
          to retract first.

          Do not apply its old curtain mask.
        */

      const companyProgress = remap(
        exchangeProgress,
        exchangeConfig.company.start,
        exchangeConfig.company.end,
      );

      companyMotion.render(companyProgress);

      /* =================================
           EXISTING FOUNDER ENTRANCE
        ================================= */

      const founderMask = founderEntrance.render(clamp(progress - 3));

      /* =================================
           EXISTING SHARED FOUNDER PORTRAIT
        ================================= */

      founderMotion.render(clamp(progress - 4));

      /* =================================
           EXISTING PARALLAX BACKDROP
        ================================= */

      setParallaxBackdrop(isServicesParallax);

      /* =================================
           PANEL VISIBILITY AND MOVEMENT
        ================================= */

      panels.forEach((panel, index) => {
        const isLower = index === lowerIndex;

        const isUpper = index === upperIndex;

        const isVisible = (isLower && !atEnd) || (isUpper && !atStart);

        let zIndex = index + 1;

        let mask = "none";

        let transform = "none";

        let transformOrigin = "center center";

        let willChange = "auto";

        /* =============================
               ABOUT US 02 -> SERVICES

               ORIGINAL EDITORIAL PARALLAX
            ============================= */

        if (isServicesParallax) {
          if (index === 0) {
            zIndex = 1;

            transform = servicesParallax.outgoingTransform;

            transformOrigin = "center center";

            willChange = "transform";
          }

          if (index === 1) {
            zIndex = 2;

            transform = servicesParallax.incomingTransform;

            willChange = "transform";
          }
        } else if (isContentExchange) {

        /* =============================
               SERVICES -> WHY CHOOSE US

               NEW STAGGERED CONTENT EXCHANGE

               Both panels remain stationary.

               Only their content moves.
               Incoming canvas crossfades.

               No curtain, bubble or sudden
               physical panel replacement.
            ============================= */
          if (index === 1) {
            zIndex = 2;

            mask = "none";

            transform = "none";
          }

          if (index === 2) {
            zIndex = 3;

            mask = "none";

            transform = "none";

            willChange = "opacity";
          }
        } else if (isFounderEntrance && index === 3) {

        /* =============================
               WHY CHOOSE US -> FOUNDER

               ORIGINAL CINEMATIC APERTURE
            ============================= */
          mask = founderMask;

          willChange = "clip-path";
        }

        /* =============================
               APPLY CURRENT PANEL FRAME
            ============================= */

        panel.style.zIndex = String(zIndex);

        panel.style.visibility = isVisible ? "visible" : "hidden";

        panel.style.transformOrigin = transformOrigin;

        panel.style.transform = transform;

        panel.style.boxShadow = "none";

        panel.style.clipPath = mask;

        panel.style.setProperty("-webkit-clip-path", mask);

        panel.style.willChange = willChange;

        panel.style.pointerEvents = isVisible ? "" : "none";
      });

      /* =================================
           APPLY CONTENT EXCHANGE LAST

           Services parallax has finished
           rendering its transforms.

           The exchange renderer may now
           safely control the outgoing tiles.
        ================================= */

      if (isContentExchange) {
        renderContentExchange(exchangeProgress);

        company.style.pointerEvents = "none";
      }

      /* =================================
           SERVICES INTERACTION PROTECTION

           Enable colour hover and keyboard
           input only at the completed
           Services scroll stop.
        ================================= */

      const servicesInteractive = Math.abs(progress - 2) <= 0.00001;

      services.inert = !servicesInteractive;

      services.style.pointerEvents = servicesInteractive ? "auto" : "none";

      /* =================================
           ORIGINAL ABOUT US VIDEO CONTROL
        ================================= */

      const covered = panelProgress >= 0.99999;

      if (stage.hasAttribute("data-about-covered") !== covered) {
        stage.toggleAttribute("data-about-covered", covered);
      }
    }

    /* ===================================
         ORIGINAL HOMEPAGE BUBBLE SWIPE

         Same geometry and timing.
      =================================== */

    function renderSurface(value: number) {
      const progress = clamp(value);

      const surface = ABOUT_MOTION.surface;

      const covered = progress >= 0.99999;

      const mask = createBubbleMask(progress, {
        amplitude:
          track.clientWidth <= 600
            ? surface.mobileAmplitude
            : surface.amplitude,

        segments: surface.segments,

        ease: surface.ease,
      });

      track.style.setProperty("--ayush-home-mask", mask);

      homeLayers.forEach((layer) => {
        layer.style.setProperty("clip-path", mask);

        layer.style.setProperty("-webkit-clip-path", mask);

        layer.style.visibility = covered ? "hidden" : "visible";

        layer.style.opacity = covered ? "0" : "1";

        layer.style.willChange =
          progress > 0.00001 && !covered ? "clip-path" : "auto";
      });
    }

    /* ===================================
         ORIGINAL HOME -> ABOUT US TIMELINE
      =================================== */

    gsap.set(background, {
      scale: ABOUT_MOTION.background.initialScale,

      y: 0,

      yPercent: ABOUT_MOTION.background.initialY,

      transformOrigin: "center center",

      force3D: true,
    });

    gsap.set(heading, {
      clipPath: "inset(0% 100% 0% 0%)",
    });

    gsap.set(signature, {
      y: ABOUT_MOTION.signature.distance,

      autoAlpha: 0,
    });

    const homeTimeline = gsap.timeline({
      paused: true,

      defaults: {
        ease: "none",
      },
    });

    homeTimeline.to(
      background,
      {
        scale: 1,

        y: 0,

        yPercent: 0,

        duration: ABOUT_MOTION.background.duration,

        ease: ABOUT_MOTION.background.ease,
      },
      0,
    );

    homeTimeline.to(
      heading,
      {
        clipPath: "inset(0% 0% 0% 0%)",

        duration: ABOUT_MOTION.heading.duration,

        ease: ABOUT_MOTION.heading.ease,
      },
      ABOUT_MOTION.heading.start,
    );

    homeTimeline.to(
      signature,
      {
        y: 0,

        autoAlpha: 1,

        duration: ABOUT_MOTION.signature.duration,

        ease: ABOUT_MOTION.signature.ease,
      },
      ABOUT_MOTION.signature.start,
    );

    /* ===================================
         CONTROLLER AVAILABILITY
      =================================== */

    function isControllerAvailable() {
      return (
        !disposed && !document.hidden && !html.classList.contains("is-loading")
      );
    }

    /* ===================================
         SCROLL BOUNDARIES
      =================================== */

    function getScrollBounds(trigger = master) {
      if (!trigger) {
        return null;
      }

      const maxScroll = ScrollTrigger.maxScroll(window);

      const start = Math.max(0, trigger.start);

      const end = Math.min(maxScroll, trigger.end);

      if (end <= start) {
        return null;
      }

      return {
        start,
        end,
        distance: end - start,
      };
    }

    /* ===================================
         SINGLE SOURCE OF TRUTH

         Window scroll position determines
         every visual frame.
      =================================== */

    function syncFromScroll(force = false, trigger = master) {
      if (!isControllerAvailable() || !trigger) {
        return;
      }

      const bounds = getScrollBounds(trigger);

      if (!bounds) {
        return;
      }

      const raw =
        clamp((window.scrollY - bounds.start) / bounds.distance) * segmentCount;

      const nearest = Math.round(raw);

      const pixelsPerSegment = bounds.distance / segmentCount;

      const logical =
        Math.abs(raw - nearest) * pixelsPerSegment <= config.tolerance
          ? nearest
          : raw;

      if (!force && logical === lastLogicalPosition) {
        return;
      }

      const firstSegment = clamp(logical);

      homeTimeline.progress(firstSegment, true);

      renderSurface(clamp(firstSegment / ABOUT_MOTION.surface.duration));

      renderVerticalReveal(Math.max(0, logical - 1));

      /*
          Cache only after all visual
          modules finish rendering.
        */

      lastLogicalPosition = logical;
    }

    /* ===================================
         MASTER SCROLLTRIGGER
      =================================== */

    master = ScrollTrigger.create({
      id: "ayush-curved-surface",

      trigger: track,

      start: "top top",

      end: "clamp(bottom bottom)",

      markers: config.markers,

      onUpdate: (self) => {
        syncFromScroll(false, self);
      },

      onRefresh: (self) => {
        syncFromScroll(true, self);
      },
    });

    /* ===================================
         LOGICAL SCROLL STOPS
      =================================== */

    function getStops() {
      const bounds = getScrollBounds();

      if (!bounds) {
        return null;
      }

      return Array.from(
        {
          length: segmentCount + 1,
        },
        (_, index) =>
          Math.round(bounds.start + (bounds.distance * index) / segmentCount),
      );
    }

    function getDestination(direction: ScrollDirection) {
      const stops = getStops();

      if (!stops) {
        return null;
      }

      const current = window.scrollY;

      if (direction === 1) {
        const index = stops.findIndex(
          (stop) => stop > current + config.tolerance,
        );

        if (index < 0) {
          return null;
        }

        return {
          position: stops[index],

          segment: index - 1,
        };
      }

      for (let index = stops.length - 1; index >= 0; index--) {
        if (stops[index] < current - config.tolerance) {
          return {
            position: stops[index],

            segment: index,
          };
        }
      }

      return null;
    }

    function canTransition(direction: ScrollDirection) {
      if (!isControllerAvailable()) {
        return false;
      }

      const bounds = getScrollBounds();

      if (!bounds) {
        return false;
      }

      const current = window.scrollY;

      const tolerance = config.tolerance;

      if (
        current < bounds.start - tolerance ||
        current > bounds.end + tolerance
      ) {
        return false;
      }

      return direction === 1
        ? current < bounds.end - tolerance
        : current > bounds.start + tolerance;
    }

    /* ===================================
         EXISTING SCROLL BUFFER
      =================================== */

    function clearSettleTimer() {
      if (settleTimer !== undefined) {
        window.clearTimeout(settleTimer);

        settleTimer = undefined;
      }
    }

    function resetWheelGesture() {
      if (wheelTimer !== undefined) {
        window.clearTimeout(wheelTimer);

        wheelTimer = undefined;
      }

      wheelTravel = 0;

      wheelLocked = false;
    }

    function refreshWheelGesture() {
      if (wheelTimer !== undefined) {
        window.clearTimeout(wheelTimer);
      }

      wheelTimer = window.setTimeout(() => {
        wheelTimer = undefined;

        wheelLocked = false;

        wheelTravel = 0;
      }, config.gestureIdleDelay);
    }

    function stopTransition() {
      clearSettleTimer();

      const activeTween = scrollTween;

      scrollTween = null;

      activeTween?.kill();
    }

    /* ===================================
         ONE SCROLL = ONE FULL TRANSITION
      =================================== */

    function transitionTo(direction: ScrollDirection) {
      if (scrollTween || !canTransition(direction)) {
        return;
      }

      const next = getDestination(direction);

      if (!next) {
        return;
      }

      clearSettleTimer();

      const destination = next.position;

      /* =================================
           INDEPENDENT TRANSITION TIMINGS

           0: Home -> About Us 01
           1: About Us 01 -> About Us 02
           2: About Us 02 -> Services
           3: Services -> Why Choose Us
           4: Why Choose Us -> Founder
           5: Founder -> Founder Profile

           Only segment 3 has changed.
        ================================= */

      const motion =
        next.segment === 0
          ? ABOUT_MOTION.scroll
          : next.segment === 1
            ? ABOUT_CONTENT_MOTION
            : next.segment === 2
              ? SERVICES_MOTION
              : next.segment === 3
                ? CONTENT_EXCHANGE_MOTION
                : next.segment === 4
                  ? FOUNDER_MOTION.entrance
                  : FOUNDER_MOTION;

      const duration =
        direction === 1 ? motion.forwardDuration : motion.reverseDuration;

      const tween = gsap.to(window, {
        scrollTo: {
          y: destination,

          autoKill: false,
        },

        duration,

        ease: motion.ease,

        overwrite: "auto",

        onUpdate: () => {
          ScrollTrigger.update();

          syncFromScroll();
        },

        onComplete: () => {
          if (scrollTween !== tween) {
            return;
          }

          scrollTween = null;

          window.scrollTo(0, destination);

          ScrollTrigger.update();

          /*
                Synchronize the exact endpoint.

                Restores all temporary content
                exchange styles automatically.
              */

          syncFromScroll(true);

          scheduleNativeSettle();
        },

        onInterrupt: () => {
          if (scrollTween !== tween) {
            return;
          }

          scrollTween = null;

          syncFromScroll(true);

          scheduleNativeSettle();
        },
      });

      scrollTween = tween;
    }

    /* ===================================
         NESTED SCROLL COMPATIBILITY
      =================================== */

    function shouldIgnoreInput(event: Event, direction: ScrollDirection) {
      for (const node of event.composedPath()) {
        if (!(node instanceof HTMLElement)) {
          continue;
        }

        if (node === document.body || node === html) {
          break;
        }

        if (
          node.matches(
            "input, textarea, select, [contenteditable='true'], [role='dialog'], .ape-menu-panel, [data-native-scroll]",
          ) ||
          node.isContentEditable
        ) {
          return true;
        }

        const style = window.getComputedStyle(node);

        const scrollable = /auto|scroll|overlay/.test(style.overflowY);

        if (!scrollable) {
          continue;
        }

        if (node.scrollHeight <= node.clientHeight + 1) {
          continue;
        }

        const canScrollUp = node.scrollTop > 1;

        const canScrollDown =
          node.scrollTop + node.clientHeight < node.scrollHeight - 1;

        if (
          (direction === -1 && canScrollUp) ||
          (direction === 1 && canScrollDown) ||
          style.overscrollBehaviorY === "contain" ||
          style.overscrollBehaviorY === "none"
        ) {
          return true;
        }
      }

      return false;
    }

    /* ===================================
         MOUSE AND TRACKPAD CONTROLLER
      =================================== */

    function handleWheel(event: WheelEvent) {
      if (
        !isControllerAvailable() ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
      }

      let delta = event.deltaY;

      if (event.deltaMode === 1) {
        delta *= 16;
      }

      if (event.deltaMode === 2) {
        delta *= window.innerHeight;
      }

      if (Math.abs(delta) < 0.1) {
        return;
      }

      const direction: ScrollDirection = delta > 0 ? 1 : -1;

      if (shouldIgnoreInput(event, direction)) {
        return;
      }

      /* PREVENT INTERRUPTED TRANSITIONS */

      if (scrollTween || wheelLocked) {
        if (event.cancelable) {
          event.preventDefault();
        }

        wheelLocked = true;

        refreshWheelGesture();

        return;
      }

      if (!canTransition(direction) || !event.cancelable) {
        return;
      }

      event.preventDefault();

      clearSettleTimer();

      if (direction !== wheelDirection) {
        wheelTravel = 0;
      }

      wheelDirection = direction;

      wheelTravel += Math.abs(delta);

      refreshWheelGesture();

      if (wheelTravel < config.wheelThreshold) {
        return;
      }

      wheelLocked = true;

      wheelTravel = 0;

      transitionTo(direction);
    }

    /* ===================================
         MOBILE TOUCH CONTROLLER
      =================================== */

    function handleTouchStart(event: TouchEvent) {
      touchGesture = null;

      if (!isControllerAvailable() || event.touches.length !== 1) {
        return;
      }

      const touch = event.touches[0];

      touchGesture = {
        startX: touch.clientX,

        startY: touch.clientY,

        consumed: false,
      };

      clearSettleTimer();
    }

    function handleTouchMove(event: TouchEvent) {
      if (
        !touchGesture ||
        !isControllerAvailable() ||
        event.touches.length !== 1
      ) {
        return;
      }

      const touch = event.touches[0];

      const deltaX = touchGesture.startX - touch.clientX;

      const deltaY = touchGesture.startY - touch.clientY;

      if (Math.abs(deltaX) > Math.abs(deltaY) || deltaY === 0) {
        return;
      }

      const direction: ScrollDirection = deltaY > 0 ? 1 : -1;

      if (shouldIgnoreInput(event, direction)) {
        return;
      }

      if (touchGesture.consumed || scrollTween) {
        if (event.cancelable) {
          event.preventDefault();
        }

        touchGesture.consumed = true;

        return;
      }

      if (!canTransition(direction) || !event.cancelable) {
        return;
      }

      event.preventDefault();

      if (Math.abs(deltaY) < config.touchThreshold) {
        return;
      }

      touchGesture.consumed = true;

      transitionTo(direction);
    }

    function handleTouchEnd() {
      touchGesture = null;

      scheduleNativeSettle();
    }

    /* ===================================
         KEYBOARD NAVIGATION
      =================================== */

    function handleKeyDown(event: KeyboardEvent) {
      if (
        !isControllerAvailable() ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }

      let direction: ScrollDirection | null = null;

      switch (event.key) {
        case "ArrowDown":
        case "PageDown":
          direction = 1;
          break;

        case "ArrowUp":
        case "PageUp":
          direction = -1;
          break;

        case " ":
          direction = event.shiftKey ? -1 : 1;
          break;

        default:
          return;
      }

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        target.closest("button, a, input, textarea, select, [contenteditable]")
      ) {
        return;
      }

      if (shouldIgnoreInput(event, direction)) {
        return;
      }

      if (!scrollTween && !canTransition(direction)) {
        return;
      }

      event.preventDefault();

      if (event.repeat || scrollTween) {
        return;
      }

      transitionTo(direction);
    }

    /* ===================================
         NATIVE SCROLL SETTLEMENT
      =================================== */

    function scheduleNativeSettle() {
      clearSettleTimer();

      if (
        !isControllerAvailable() ||
        scrollTween ||
        pointerHeld ||
        touchGesture
      ) {
        return;
      }

      const bounds = getScrollBounds();

      const stops = getStops();

      if (!bounds || !stops) {
        return;
      }

      const current = window.scrollY;

      if (
        current < bounds.start ||
        current > bounds.end ||
        stops.some((stop) => Math.abs(stop - current) <= config.tolerance)
      ) {
        return;
      }

      settleTimer = window.setTimeout(() => {
        settleTimer = undefined;

        if (
          scrollTween ||
          pointerHeld ||
          touchGesture ||
          !isControllerAvailable()
        ) {
          return;
        }

        const currentBounds = getScrollBounds();

        const currentStops = getStops();

        if (!currentBounds || !currentStops) {
          return;
        }

        const position = window.scrollY;

        if (position <= currentBounds.start || position >= currentBounds.end) {
          return;
        }

        const nearest = currentStops.reduce((best, stop) =>
          Math.abs(stop - position) < Math.abs(best - position) ? stop : best,
        );

        if (Math.abs(nearest - position) <= config.tolerance) {
          return;
        }

        transitionTo(nearest > position ? 1 : -1);
      }, config.settleDelay);
    }

    /* ===================================
         NATIVE SCROLL SYNCHRONIZATION
      =================================== */

    function handleNativeScroll() {
      if (!isControllerAvailable()) {
        return;
      }

      syncFromScroll();

      if (!scrollTween) {
        scheduleNativeSettle();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType !== "touch") {
        pointerHeld = true;

        clearSettleTimer();
      }
    }

    function handlePointerUp() {
      pointerHeld = false;

      scheduleNativeSettle();
    }

    /* ===================================
         EXISTING NAVBAR COMPATIBILITY

         Services targets logical stop 3.
      =================================== */

    function handleNavigationClick(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const link = target.closest<HTMLAnchorElement>(
        'a[href="#home"], a[href="#about"], a[href="#services"]',
      );

      if (!link) {
        return;
      }

      stopTransition();

      resetWheelGesture();

      if (link.hash === "#services") {
        const stops = getStops();

        if (!stops || !isControllerAvailable()) {
          return;
        }

        event.preventDefault();

        window.scrollTo(0, stops[3]);

        ScrollTrigger.update();

        syncFromScroll(true);
      }
    }

    /* ===================================
         EXISTING SCROLL STATE RECOVERY

         Browser focus changes,
         hidden tabs, resize and
         Safari page restoration.
      =================================== */

    function cancelRecovery() {
      if (recoveryFrame !== null) {
        window.cancelAnimationFrame(recoveryFrame);

        recoveryFrame = null;
      }
    }

    function suspendController() {
      cancelRecovery();

      stopTransition();

      resetWheelGesture();

      pointerHeld = false;

      touchGesture = null;
    }

    function recoverController() {
      if (!isControllerAvailable()) {
        return;
      }

      suspendController();

      recoveryFrame = window.requestAnimationFrame(() => {
        recoveryFrame = null;

        if (!isControllerAvailable()) {
          return;
        }

        ScrollTrigger.refresh();

        ScrollTrigger.update();

        syncFromScroll(true);

        scheduleNativeSettle();
      });
    }

    function handleVisibility() {
      if (document.hidden) {
        suspendController();
      } else {
        recoverController();
      }
    }

    function handleRefresh() {
      syncFromScroll(true);
    }

    /* ===================================
         REGISTER EVENT LISTENERS
      =================================== */

    const signal = events.signal;

    window.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
      signal,
    });

    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
      signal,
    });

    window.addEventListener("touchmove", handleTouchMove, {
      passive: false,
      capture: true,
      signal,
    });

    window.addEventListener("touchend", handleTouchEnd, {
      passive: true,
      signal,
    });

    window.addEventListener("touchcancel", handleTouchEnd, {
      passive: true,
      signal,
    });

    window.addEventListener("keydown", handleKeyDown, {
      signal,
    });

    window.addEventListener("scroll", handleNativeScroll, {
      passive: true,
      signal,
    });

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
      signal,
    });

    window.addEventListener("pointerup", handlePointerUp, {
      passive: true,
      signal,
    });

    window.addEventListener("pointercancel", handlePointerUp, {
      passive: true,
      signal,
    });

    window.addEventListener("click", handleNavigationClick, {
      capture: true,
      signal,
    });

    window.addEventListener("resize", recoverController, {
      passive: true,
      signal,
    });

    window.addEventListener("blur", suspendController, {
      signal,
    });

    window.addEventListener("focus", recoverController, {
      signal,
    });

    window.addEventListener("pagehide", suspendController, {
      signal,
    });

    window.addEventListener("pageshow", recoverController, {
      signal,
    });

    document.addEventListener("visibilitychange", handleVisibility, {
      signal,
    });

    ScrollTrigger.addEventListener("refresh", handleRefresh);

    /* ===================================
         INITIAL STATE
      =================================== */

    ScrollTrigger.refresh();

    syncFromScroll(true);

    scheduleNativeSettle();

    /* ===================================
         CUSTOM FONT SYNCHRONIZATION
      =================================== */

    void document.fonts.ready.then(() => {
      if (!disposed) {
        syncFromScroll(true);
      }
    });

    /* ===================================
         COMPLETE CONTROLLER CLEANUP
      =================================== */

    return () => {
      disposed = true;

      suspendController();

      events.abort();

      ScrollTrigger.removeEventListener("refresh", handleRefresh);

      master?.kill();

      homeTimeline.kill();

      /* =================================
           RESTORE CONTENT EXCHANGE FIRST
        ================================= */

      restoreContentExchange();

      /* =================================
           DESTROY EXISTING MOTION MODULES
        ================================= */

      founderEntrance.destroy();

      founderMotion.destroy();

      companyMotion.destroy();

      servicesMotion.destroy();

      aboutContentMotion.destroy();

      /* =================================
           RESTORE EXCHANGE ELEMENT STYLES
        ================================= */

      exchangeElements.forEach((element, index) => {
        restoreProperties(element, originalExchangeStyles[index]);
      });

      restoreProperties(company, originalCompanyOpacity);

      contentExchangeActive = false;

      /* =================================
           RESTORE TRACK
        ================================= */

      track.classList.remove("ayush-cascade-ready");

      restoreProperties(track, originalTrackStyles);

      /* =================================
           RESTORE BACKDROP
        ================================= */

      restoreProperties(section, originalSectionStyles);

      parallaxBackdropActive = false;

      /* =================================
           RESTORE PHYSICAL PANELS
        ================================= */

      panels.forEach((panel, index) => {
        restoreProperties(panel, originalPanelStyles[index]);
      });

      /* =================================
           RESTORE HOMEPAGE LAYERS
        ================================= */

      homeLayers.forEach((layer, index) => {
        restoreProperties(layer, originalHomeStyles[index]);
      });

      /* =================================
           RESTORE SERVICES INTERACTION
        ================================= */

      services.inert = originalServicesInert;

      /* =================================
           RESTORE VIDEO STATE
        ================================= */

      stage.toggleAttribute("data-about-covered", originalCovered);
    };
  });

  return () => {
    media.revert();
  };
}
