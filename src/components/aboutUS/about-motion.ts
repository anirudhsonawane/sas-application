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

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* =========================================
   MASTER SCROLL STRUCTURE

   0 = Homepage
   1 = About Us
   2 = Company Review 01
   3 = Founder Introduction
   4 = Founder Profile
   5 = Our Commitment
========================================= */

export const ABOUT_SCROLL_SEGMENTS = 5;

/* =========================================
   ORIGINAL ANIMATION CONTROLS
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

  verticalReveal: {
    forwardDuration: 2.0,
    reverseDuration: 2.0,
    ease: "power2.inOut",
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

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

/* =========================================
   INITIALIZE ABOUT US MOTION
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

  const companyElement = section.querySelector<HTMLElement>(".company-review");

  const unitTwo = section.querySelector<HTMLElement>(".about-unit-two");

  const unitThree = section.querySelector<HTMLElement>(".about-unit-three");

  const heading = headingWords[0]?.closest<HTMLElement>(".about-heading");

  /* VALIDATE REQUIRED ELEMENTS */

  if (
    !trackElement ||
    !homepage ||
    !homeBackground ||
    !homeContent ||
    !companyElement ||
    !unitTwo ||
    !unitThree ||
    !heading
  ) {
    console.warn("AYUSH: Required About Us animation elements are missing.");

    return () => {};
  }

  const track: HTMLElement = trackElement;

  const companyPanel: HTMLElement = companyElement;

  /* =====================================
     UPDATED PHYSICAL PANELS

     Founder Introduction and Profile
     continue sharing one physical panel.
  ===================================== */

  const panels: HTMLElement[] = [stage, companyPanel, unitTwo, unitThree];

  const segmentCount = ABOUT_SCROLL_SEGMENTS;

  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const config = ABOUT_MOTION.scroll;

    const html = document.documentElement;

    const state = {
      progress: 0,
      verticalProgress: 0,
    };

    let disposed = false;

    let scrollTween: gsap.core.Tween | null = null;

    let wheelLocked = false;
    let wheelTravel = 0;

    let wheelDirection: ScrollDirection = 1;

    let wheelTimer: number | undefined;
    let settleTimer: number | undefined;

    let pointerHeld = false;

    let touchGesture: TouchGesture | null = null;

    /* =================================
         STICKY SCROLL STRUCTURE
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
         COMPANY REVIEW ANIMATION
      ================================= */

    const companyMotion = initializeCompanyMotion(companyPanel, stage);

    /* =================================
         EXISTING FOUNDER CONTROLLERS
      ================================= */

    const founderMotion = initializeFounderMotion(unitTwo);

    /*
        The original founder aperture
        now transitions from Company Review
        instead of directly from About Us.
      */

    const founderEntrance = initializeFounderEntrance(unitTwo, companyPanel);

    /* =================================
         MASTER PANEL REVEAL

         Vertical progress:

         0 = About Us
         1 = Company Review
         2 = Founder Introduction
         3 = Founder Profile
         4 = Commitment
      ================================= */

    function renderVerticalReveal() {
      const raw = Math.max(
        0,
        Math.min(segmentCount - 1, state.verticalProgress),
      );

      const nearest = Math.round(raw);

      const segmentPixels = Math.max(1, stage.clientHeight * config.distance);

      const progress =
        Math.abs(raw - nearest) * segmentPixels <= config.tolerance
          ? nearest
          : raw;

      /* =================================
           SHARED FOUNDER PANEL MAPPING

           The founder remains pinned during
           its cover-to-profile transition.
        ================================= */

      const panelProgress =
        progress <= 2 ? progress : progress <= 3 ? 2 : progress - 1;

      /* =================================
           NEW COMPANY REVIEW REVEAL
        ================================= */

      const companyMask = companyMotion.render(clamp(progress));

      /* =================================
           ORIGINAL SHARED PORTRAIT
        ================================= */

      founderMotion.render(clamp(progress - 2));

      /* =================================
           ORIGINAL CINEMATIC APERTURE
        ================================= */

      const entranceMask = founderEntrance.render(clamp(progress - 1));

      /* =================================
           PHYSICAL PANEL MANAGEMENT
        ================================= */

      const lowerIndex = Math.min(panels.length - 2, Math.floor(panelProgress));

      const upperIndex = lowerIndex + 1;

      const revealProgress = clamp(panelProgress - lowerIndex);

      const atStart = revealProgress <= 0.00001;

      const atEnd = revealProgress >= 0.99999;

      const maskTop = (1 - revealProgress) * 100;

      panels.forEach((panel, index) => {
        const isLower = index === lowerIndex;

        const isUpper = index === upperIndex;

        const isVisible = (isLower && !atEnd) || (isUpper && !atStart);

        panel.style.zIndex = String(index + 1);

        panel.style.visibility = isVisible ? "visible" : "hidden";

        panel.style.transform = "none";

        panel.style.boxShadow = "none";

        const isRevealing = isUpper && !atStart && !atEnd;

        /* =================================
             SELECT INDEPENDENT REVEAL TYPE

             Company:
             Floating Document Reveal

             Founder:
             Cinematic Portrait Aperture

             Commitment:
             Original Vertical Mask
          ================================= */

        let mask = "none";

        if (isRevealing) {
          if (index === 1) {
            mask = companyMask;
          } else if (index === 2) {
            mask = entranceMask;
          } else {
            mask = `inset(${maskTop.toFixed(4)}% 0% 0% 0%)`;
          }
        }

        panel.style.clipPath = mask;

        panel.style.setProperty("-webkit-clip-path", mask);

        panel.style.willChange = isRevealing ? "clip-path" : "auto";

        panel.style.pointerEvents = isVisible ? "" : "none";
      });

      /* =================================
           EXISTING VIDEO SYNCHRONIZATION
        ================================= */

      const covered = panelProgress >= 0.99999;

      if (stage.hasAttribute("data-about-covered") !== covered) {
        stage.toggleAttribute("data-about-covered", covered);
      }
    }

    renderVerticalReveal();

    /* =================================
         ORIGINAL HOMEPAGE BUBBLE SWIPE
      ================================= */

    const surfaceEase = gsap.parseEase(ABOUT_MOTION.surface.ease);

    function renderSurface() {
      const progress = clamp(state.progress);

      const surface = ABOUT_MOTION.surface;

      if (progress <= 0.00001) {
        track.style.setProperty("--ayush-home-mask", "inset(0%)");

        return;
      }

      if (progress >= 0.99999) {
        track.style.setProperty("--ayush-home-mask", "inset(0% 0% 100% 0%)");

        return;
      }

      const amplitude =
        track.clientWidth <= 600 ? surface.mobileAmplitude : surface.amplitude;

      const eased = surfaceEase(progress);

      const curvature = Math.sin(Math.PI * eased) * amplitude;

      const baseHeight = 1 - eased;

      const points: string[] = ["0% 0%", "100% 0%"];

      for (let index = surface.segments; index >= 0; index--) {
        const x = index / surface.segments;

        const wave = Math.sin(Math.PI * x) * curvature;

        const y = clamp(baseHeight - wave);

        points.push(`${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`);
      }

      track.style.setProperty(
        "--ayush-home-mask",
        `polygon(${points.join(", ")})`,
      );
    }

    renderSurface();

    /* =================================
         ORIGINAL INITIAL VISUAL STATES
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

    /* =================================
         MASTER SCROLL TIMELINE
      ================================= */

    const timeline = gsap.timeline({
      defaults: {
        ease: "none",
      },

      scrollTrigger: {
        id: "ayush-curved-surface",
        trigger: track,
        start: "top top",
        end: "clamp(bottom bottom)",
        scrub: true,
        invalidateOnRefresh: true,
        markers: config.markers,
      },
    });

    /* ORIGINAL HOMEPAGE CURTAIN */

    timeline.to(
      state,
      {
        progress: 1,
        duration: ABOUT_MOTION.surface.duration,
        ease: "none",
        onUpdate: renderSurface,
      },
      0,
    );

    /* ORIGINAL BACKGROUND REVEAL */

    timeline.to(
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

    /* ORIGINAL ABOUT US HEADING */

    timeline.to(
      heading,
      {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: ABOUT_MOTION.heading.duration,
        ease: ABOUT_MOTION.heading.ease,
      },
      ABOUT_MOTION.heading.start,
    );

    /* ORIGINAL COMPANY SIGNATURE */

    timeline.to(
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
         FIVE LOGICAL SCROLL SEGMENTS

         Segment 0:
         Homepage -> About Us

         Segment 1:
         About Us -> Company Review

         Segment 2:
         Company Review -> Founder

         Segment 3:
         Founder -> Founder Profile

         Segment 4:
         Founder Profile -> Commitment
      ================================= */

    const curtainDuration = timeline.duration();

    for (let index = 1; index < segmentCount; index++) {
      timeline.to(
        state,
        {
          verticalProgress: index,
          duration: curtainDuration,
          ease: "none",
          onUpdate: renderVerticalReveal,
        },
        curtainDuration * index,
      );
    }

    /* =================================
         SINGLE SCROLL CONTROLLER
      ================================= */

    function isControllerAvailable() {
      return (
        !disposed && !document.hidden && !html.classList.contains("is-loading")
      );
    }

    function getScrollBounds() {
      const trigger = timeline.scrollTrigger;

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

    /* =================================
         CALCULATE SCROLL STOPS
      ================================= */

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

    /* =================================
         NEXT SCROLL DESTINATION
      ================================= */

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

    /* =================================
         CHECK TRANSITION AVAILABILITY
      ================================= */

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

      if (direction === 1) {
        return current < bounds.end - tolerance;
      }

      return current > bounds.start + tolerance;
    }

    /* =================================
         ORIGINAL SCROLL BUFFER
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
         AUTOMATIC PAGE TRANSITION
      ================================= */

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
           INDEPENDENT ANIMATION TIMINGS
        ================================= */

      const motion =
        next.segment === 0
          ? ABOUT_MOTION.scroll
          : next.segment === 1
            ? COMPANY_MOTION
            : next.segment === 2
              ? FOUNDER_MOTION.entrance
              : next.segment === 3
                ? FOUNDER_MOTION
                : ABOUT_MOTION.verticalReveal;

      const duration =
        direction === 1 ? motion.forwardDuration : motion.reverseDuration;

      scrollTween = gsap.to(window, {
        scrollTo: {
          y: destination,
          autoKill: false,
        },

        duration,

        ease: motion.ease,

        overwrite: "auto",

        onUpdate: () => {
          ScrollTrigger.update();
        },

        onComplete: () => {
          scrollTween = null;

          window.scrollTo(0, destination);

          ScrollTrigger.update();
        },

        onInterrupt: () => {
          scrollTween = null;
        },
      });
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
         ORIGINAL MOUSE + TRACKPAD SUPPORT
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

      /* Prevent overlapping transitions. */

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
         ORIGINAL MOBILE TOUCH SUPPORT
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
         ORIGINAL KEYBOARD ACCESSIBILITY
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
         ORIGINAL NATIVE SCROLL FALLBACK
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

    function handleNativeScroll() {
      if (disposed || scrollTween) {
        return;
      }

      scheduleNativeSettle();
    }

    /* =================================
         POINTER INTERACTION
      ================================= */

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
         ORIGINAL NAVBAR COMPATIBILITY
      ================================= */

    function handleNavigationClick(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const link = target.closest<HTMLAnchorElement>(
        'a[href="#home"], a[href="#about"]',
      );

      if (!link) {
        return;
      }

      stopTransition();

      resetWheelGesture();
    }

    /* =================================
         RESIZE HANDLING
      ================================= */

    function handleResize() {
      stopTransition();

      resetWheelGesture();

      touchGesture = null;

      renderSurface();

      renderVerticalReveal();

      scheduleNativeSettle();
    }

    /* =================================
         WINDOW VISIBILITY
      ================================= */

    function handleBlur() {
      pointerHeld = false;

      touchGesture = null;

      resetWheelGesture();

      clearSettleTimer();
    }

    function handleVisibility() {
      if (document.hidden) {
        handleBlur();
      } else {
        ScrollTrigger.update();

        scheduleNativeSettle();
      }
    }

    /* =================================
         REGISTER EVENT LISTENERS
      ================================= */

    window.addEventListener("wheel", handleWheel, {
      passive: false,
      capture: true,
    });

    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });

    window.addEventListener("touchmove", handleTouchMove, {
      passive: false,
      capture: true,
    });

    window.addEventListener("touchend", handleTouchEnd, {
      passive: true,
    });

    window.addEventListener("touchcancel", handleTouchEnd, {
      passive: true,
    });

    window.addEventListener("keydown", handleKeyDown);

    window.addEventListener("scroll", handleNativeScroll, {
      passive: true,
    });

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });

    window.addEventListener("pointerup", handlePointerUp, {
      passive: true,
    });

    window.addEventListener("pointercancel", handlePointerUp, {
      passive: true,
    });

    window.addEventListener("click", handleNavigationClick, true);

    window.addEventListener("resize", handleResize, {
      passive: true,
    });

    window.addEventListener("blur", handleBlur);

    document.addEventListener("visibilitychange", handleVisibility);

    ScrollTrigger.refresh();

    scheduleNativeSettle();

    /* =================================
         COMPLETE ANIMATION CLEANUP
      ================================= */

    return () => {
      disposed = true;

      stopTransition();

      resetWheelGesture();

      clearSettleTimer();

      touchGesture = null;

      /* CLEANUP ALL MODULES */

      founderEntrance.destroy();

      founderMotion.destroy();

      companyMotion.destroy();

      /* REMOVE EVENT LISTENERS */

      window.removeEventListener("wheel", handleWheel, true);

      window.removeEventListener("touchstart", handleTouchStart);

      window.removeEventListener("touchmove", handleTouchMove, true);

      window.removeEventListener("touchend", handleTouchEnd);

      window.removeEventListener("touchcancel", handleTouchEnd);

      window.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("scroll", handleNativeScroll);

      window.removeEventListener("pointerdown", handlePointerDown);

      window.removeEventListener("pointerup", handlePointerUp);

      window.removeEventListener("pointercancel", handlePointerUp);

      window.removeEventListener("click", handleNavigationClick, true);

      window.removeEventListener("resize", handleResize);

      window.removeEventListener("blur", handleBlur);

      document.removeEventListener("visibilitychange", handleVisibility);

      /* RESTORE ORIGINAL PAGE STRUCTURE */

      track.classList.remove("ayush-cascade-ready");

      track.style.removeProperty("--ayush-home-mask");

      track.style.removeProperty("--ayush-scroll-length");

      track.style.removeProperty("--ayush-curtain-length");

      section.style.removeProperty("--about-parallax-backdrop");

      panels.forEach((panel) => {
        panel.style.removeProperty("visibility");

        panel.style.removeProperty("transform");

        panel.style.removeProperty("z-index");

        panel.style.removeProperty("box-shadow");

        panel.style.removeProperty("clip-path");

        panel.style.removeProperty("-webkit-clip-path");

        panel.style.removeProperty("will-change");

        panel.style.removeProperty("pointer-events");
      });

      stage.removeAttribute("data-about-covered");
    };
  });

  return () => {
    media.revert();
  };
}
