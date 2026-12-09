import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

import {
  FOUNDER_MOTION,
  initializeFounderMotion,
  initializeFounderEntrance,
} from "./aboutFOUNDER/founder-motion";

import {
  COMPANY_MOTION,
  initializeCompanyMotion,
} from "../companyOverview/company-motion";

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

   LOGICAL SCROLL STOPS

   0 = Homepage
   1 = About Us 01
   2 = About Us 02
   3 = Our Services
   4 = Why Choose Us
   5 = Founder Introduction
   6 = Founder Profile

   Contact + Footer will be added later.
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

  /* VALIDATE REQUIRED ELEMENTS */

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
     PHYSICAL PANELS

     About Us 01 and 02 share one panel.
     Founder and Founder Profile share
     one panel.

     Four physical panels, six transitions.
  ===================================== */

  const panels: HTMLElement[] = [stage, services, company, founder];

  const segmentCount = ABOUT_SCROLL_SEGMENTS;

  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const config = ABOUT_MOTION.scroll;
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

    const events = new AbortController();

    /* =================================
         SAVE ORIGINAL INLINE STYLES
      ================================= */

    const homeLayers = [homeBackground, homeContent];

    const originalHomeStyles = homeLayers.map((layer) =>
      saveProperties(layer, [
        "clip-path",
        "-webkit-clip-path",
        "visibility",
        "opacity",
        "will-change",
      ]),
    );

    const originalPanelStyles = panels.map((panel) =>
      saveProperties(panel, [
        "visibility",
        "transform",
        "z-index",
        "box-shadow",
        "clip-path",
        "-webkit-clip-path",
        "will-change",
        "pointer-events",
      ]),
    );

    const originalTrackStyles = saveProperties(track, [
      "--ayush-home-mask",
      "--ayush-scroll-length",
      "--ayush-curtain-length",
    ]);

    const originalSectionStyles = saveProperties(section, [
      "--about-parallax-backdrop",
    ]);

    const originalServicesInert = services.inert;

    const originalCovered = stage.hasAttribute("data-about-covered");

    /* =================================
         SHARED STICKY SCROLL STRUCTURE
      ================================= */

    track.style.setProperty(
      "--ayush-scroll-length",
      `${config.distance * segmentCount * 100}svh`,
    );

    track.style.setProperty(
      "--ayush-curtain-length",
      `${config.distance * 100}svh`,
    );

    track.classList.add("ayush-cascade-ready");

    /* =================================
         INITIALIZE VISUAL MODULES

         All modules receive progress
         from the same master controller.
      ================================= */

    const aboutContentMotion = initializeAboutContentMotion(stage, heading);

    const servicesMotion = initializeServicesMotion(services);

    const companyMotion = initializeCompanyMotion(company);

    const founderMotion = initializeFounderMotion(founder);

    const founderEntrance = initializeFounderEntrance(founder, company);

    /* =================================
         MASTER PHYSICAL PANEL RENDERER

         Internal progress:

         0 = About Us 01
         1 = About Us 02
         2 = Services
         3 = Why Choose Us
         4 = Founder
         5 = Founder Profile
      ================================= */

    function renderVerticalReveal(value: number) {
      const progress = Math.max(0, Math.min(segmentCount - 1, value));

      /* =================================
           SHARED ABOUT US TYPOGRAPHY
        ================================= */

      aboutContentMotion.render(clamp(progress));

      /* =================================
           SERVICES INTRODUCTION
        ================================= */

      const servicesProgress = clamp(progress - 1);

      servicesMotion.render(servicesProgress);

      /* =================================
           WHY CHOOSE US
        ================================= */

      const companyMask = companyMotion.render(clamp(progress - 2));

      /* =================================
           FOUNDER INTRODUCTION
        ================================= */

      const founderMask = founderEntrance.render(clamp(progress - 3));

      /* =================================
           SHARED FOUNDER PORTRAIT
        ================================= */

      founderMotion.render(clamp(progress - 4));

      /* =================================
           PHYSICAL PANEL PROGRESS

           0 = About Us
           1 = Services
           2 = Company Overview
           3 = Founder
        ================================= */

      const panelProgress = Math.max(0, Math.min(3, progress - 1));

      const lowerIndex = Math.min(panels.length - 2, Math.floor(panelProgress));

      const upperIndex = lowerIndex + 1;

      const revealProgress = clamp(panelProgress - lowerIndex);

      const atStart = revealProgress <= 0.00001;

      const atEnd = revealProgress >= 0.99999;

      /* =================================
           ABOUT US -> SERVICES

           Reverse the stacking order only
           during the curved bubble swipe.

           The outgoing About Us panel
           must sit above Services.
        ================================= */

      const isServicesBubble =
        lowerIndex === 0 && upperIndex === 1 && !atStart && !atEnd;

      const bubble = SERVICES_MOTION.bubble;

      const servicesBubbleMask = isServicesBubble
        ? createBubbleMask(servicesProgress, {
            amplitude:
              track.clientWidth <= 600
                ? bubble.mobileAmplitude
                : bubble.amplitude,

            segments: bubble.segments,
            ease: bubble.ease,
          })
        : "none";

      /* =================================
           PANEL VISIBILITY AND MASKS
        ================================= */

      panels.forEach((panel, index) => {
        const isLower = index === lowerIndex;

        const isUpper = index === upperIndex;

        const isVisible = (isLower && !atEnd) || (isUpper && !atStart);

        let zIndex = index + 1;
        let mask = "none";

        let isAnimatingMask = false;

        /* SERVICES BUBBLE SWIPE */

        if (isServicesBubble) {
          if (index === 0) {
            zIndex = 5;

            mask = servicesBubbleMask;

            isAnimatingMask = true;
          }

          if (index === 1) {
            zIndex = 4;
          }
        } else if (index === 2 && isUpper && !atStart && !atEnd) {

        /* SERVICES -> WHY CHOOSE US */
          mask = companyMask;

          isAnimatingMask = true;
        } else if (index === 3 && isUpper && !atStart && !atEnd) {

        /* WHY CHOOSE US -> FOUNDER */
          mask = founderMask;

          isAnimatingMask = true;
        }

        panel.style.zIndex = String(zIndex);

        panel.style.visibility = isVisible ? "visible" : "hidden";

        panel.style.transform = "none";

        panel.style.boxShadow = "none";

        panel.style.clipPath = mask;

        panel.style.setProperty("-webkit-clip-path", mask);

        panel.style.willChange = isAnimatingMask ? "clip-path" : "auto";

        panel.style.pointerEvents = isVisible ? "" : "none";
      });

      /* =================================
           SERVICES INTERACTION PROTECTION

           Tiles become interactive only
           when Services is fully revealed.
        ================================= */

      const servicesInteractive = Math.abs(progress - 2) <= 0.00001;

      services.inert = !servicesInteractive;

      services.style.pointerEvents = servicesInteractive ? "auto" : "none";

      /* =================================
           ABOUT US BACKGROUND VIDEO

           Keeps the original video
           behaviour for both About states.
        ================================= */

      const covered = panelProgress >= 0.99999;

      if (stage.hasAttribute("data-about-covered") !== covered) {
        stage.toggleAttribute("data-about-covered", covered);
      }
    }

    /* =================================
         ORIGINAL HOMEPAGE BUBBLE SWIPE

         Same geometry, original timings
         and curvature retained.
      ================================= */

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

    /* =================================
         ORIGINAL HOME -> ABOUT US
         TIMELINE
      ================================= */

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

    /* =================================
         CONTROLLER AVAILABILITY
      ================================= */

    function isControllerAvailable() {
      return (
        !disposed && !document.hidden && !html.classList.contains("is-loading")
      );
    }

    /* =================================
         SCROLL BOUNDARIES
      ================================= */

    function getScrollBounds(trigger = master) {
      if (!trigger) return null;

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

    /* =================================
         SINGLE SOURCE OF TRUTH

         Actual window scroll position
         determines every visual state.
      ================================= */

    function syncFromScroll(force = false, trigger = master) {
      if (!isControllerAvailable() || !trigger) {
        return;
      }

      const bounds = getScrollBounds(trigger);

      if (!bounds) return;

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

      lastLogicalPosition = logical;

      const firstSegment = clamp(logical);

      homeTimeline.progress(firstSegment, true);

      renderSurface(clamp(firstSegment / ABOUT_MOTION.surface.duration));

      renderVerticalReveal(Math.max(0, logical - 1));
    }

    /* =================================
         MASTER SCROLLTRIGGER
      ================================= */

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

    /* =================================
         LOGICAL SCROLL STOPS
      ================================= */

    function getStops() {
      const bounds = getScrollBounds();

      if (!bounds) return null;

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

      if (!stops) return null;

      const current = window.scrollY;

      if (direction === 1) {
        const index = stops.findIndex(
          (stop) => stop > current + config.tolerance,
        );

        if (index < 0) return null;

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

      if (!bounds) return false;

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

    /* =================================
         EXISTING SCROLL BUFFER
      ================================= */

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

    /* =================================
         ONE SCROLL = ONE TRANSITION
      ================================= */

    function transitionTo(direction: ScrollDirection) {
      if (scrollTween || !canTransition(direction)) {
        return;
      }

      const next = getDestination(direction);

      if (!next) return;

      clearSettleTimer();

      const destination = next.position;

      /* =================================
           INDEPENDENT ANIMATION TIMINGS

           Existing timings remain
           unchanged.

           Services uses 1.2 seconds.
        ================================= */

      const motion =
        next.segment === 0
          ? ABOUT_MOTION.scroll
          : next.segment === 1
            ? ABOUT_CONTENT_MOTION
            : next.segment === 2
              ? SERVICES_MOTION
              : next.segment === 3
                ? COMPANY_MOTION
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

    /* =================================
         NESTED SCROLL COMPATIBILITY
      ================================= */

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

    /* =================================
         MOUSE AND TRACKPAD CONTROLLER
      ================================= */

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

      /* SCROLL BUFFER */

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

    /* =================================
         MOBILE TOUCH CONTROLLER
      ================================= */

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

    /* =================================
         KEYBOARD NAVIGATION
      ================================= */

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

    /* =================================
         NATIVE SCROLL SETTLEMENT
      ================================= */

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

    /* =================================
         NATIVE SCROLL SYNCHRONIZATION
      ================================= */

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

    /* =================================
         NAVBAR COMPATIBILITY

         #services now targets logical
         stop 3 rather than the absolute
         panel's DOM position.
      ================================= */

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

    /* =================================
         SCROLL STATE RECOVERY

         Preserves the existing protection
         against interrupted scrolling,
         hidden tabs and Safari restoration.
      ================================= */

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

    /* =================================
         EVENT LISTENERS

         AbortController removes all native
         listeners during cleanup.
      ================================= */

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

    window.addEventListener("keydown", handleKeyDown, { signal });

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

    window.addEventListener("blur", suspendController, { signal });

    window.addEventListener("focus", recoverController, { signal });

    window.addEventListener("pagehide", suspendController, { signal });

    window.addEventListener("pageshow", recoverController, { signal });

    document.addEventListener("visibilitychange", handleVisibility, { signal });

    ScrollTrigger.addEventListener("refresh", handleRefresh);

    /* =================================
         INITIAL STATE
      ================================= */

    ScrollTrigger.refresh();

    syncFromScroll(true);

    scheduleNativeSettle();

    /* Recalculate heading measurements
         after custom fonts finish loading. */

    void document.fonts.ready.then(() => {
      if (!disposed) {
        syncFromScroll(true);
      }
    });

    /* =================================
         COMPLETE CLEANUP
      ================================= */

    return () => {
      disposed = true;

      suspendController();

      events.abort();

      ScrollTrigger.removeEventListener("refresh", handleRefresh);

      master?.kill();

      homeTimeline.kill();

      founderEntrance.destroy();

      founderMotion.destroy();

      companyMotion.destroy();

      servicesMotion.destroy();

      aboutContentMotion.destroy();

      track.classList.remove("ayush-cascade-ready");

      restoreProperties(track, originalTrackStyles);

      restoreProperties(section, originalSectionStyles);

      panels.forEach((panel, index) => {
        restoreProperties(panel, originalPanelStyles[index]);
      });

      homeLayers.forEach((layer, index) => {
        restoreProperties(layer, originalHomeStyles[index]);
      });

      services.inert = originalServicesInert;

      stage.toggleAttribute("data-about-covered", originalCovered);
    };
  });

  return () => {
    media.revert();
  };
}
