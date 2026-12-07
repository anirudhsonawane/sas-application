import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SINGLE SCROLL TRANSITION
   CURVED CURTAIN REVEAL
========================================= */

/* =========================================
   MASTER ANIMATION CONTROLS
========================================= */

const ABOUT_MOTION = {
  /* =====================================
     SINGLE SCROLL SETTINGS
  ===================================== */

  scroll: {
    // Scroll track length
    distance: 0.85,

    // Home to About Us animation duration
    forwardDuration: 1.7,

    // About Us to Home animation duration
    reverseDuration: 1.3,

    // Smooth acceleration and deceleration
    ease: "power3.inOut",

    // Mouse / trackpad sensitivity
    wheelThreshold: 8,

    // Mobile swipe sensitivity
    touchThreshold: 25,

    // Trackpad gesture reset delay (ms)
    gestureIdleDelay: 220,

    // Native scrollbar fallback delay (ms)
    settleDelay: 180,

    // Scroll boundary tolerance
    tolerance: 2,

    // Debugging
    markers: false,
  },

  /* =====================================
     ORIGINAL CURVED CURTAIN REVEAL
  ===================================== */

  editorialParallax: {
    forwardDuration: 2.0,
    reverseDuration: 2.0,
    ease: "power2.inOut",
    outgoingTranslate: 28,
    outgoingScale: 0.955,
    incomingTranslate: 100,
  },

  surface: {
    amplitude: 0.22,

    mobileAmplitude: 0.12,

    segments: 64,

    duration: 0.85,

    ease: "power1.inOut",
  },

  /* =====================================
     ORIGINAL BACKGROUND PARALLAX
  ===================================== */

  background: {
    initialScale: 1.1,

    initialY: 3,

    duration: 0.95,

    ease: "power2.out",
  },

  /* =====================================
     ORIGINAL ABOUT US HEADING
  ===================================== */

  heading: {
    start: 0.48,

    duration: 0.36,

    stagger: 0.075,

    distance: 115,

    ease: "power4.out",
  },

  /* =====================================
     ORIGINAL COMPANY SIGNATURE
  ===================================== */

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

/* =========================================
   UTILITIES
========================================= */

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
  /* =====================================
     EXISTING PAGE STRUCTURE
  ===================================== */

  const track = section.closest<HTMLElement>(".ayush-cascade-track");

  const homepage = track?.querySelector<HTMLElement>(".landing-page");

  const homeBackground = homepage?.querySelector<HTMLElement>(
    ".landing-background",
  );

  const homeContent = homepage?.querySelector<HTMLElement>(".landing-content");

  if (!track || !homepage || !homeBackground || !homeContent) {
    console.warn("AYUSH: Required curtain reveal elements not found.");

    return () => {};
  }

  /* =====================================
     RESPONSIVE GSAP CONTEXT
  ===================================== */

  const unitTwo = section.querySelector<HTMLElement>(".about-unit-two");
  const unitThree = section.querySelector<HTMLElement>(".about-unit-three");

  if (!unitTwo || !unitThree) {
    console.warn("AYUSH: About Us Unit 02 or Unit 03 is missing.");
    return () => {};
  }

  const panels = [stage, unitTwo, unitThree];
  const segmentCount = panels.length;
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    const config = ABOUT_MOTION.scroll;

    const html = document.documentElement;

    /* =================================
         CONTROLLER STATE
      ================================= */

    const state = {
      progress: 0,
      editorialProgress: 0,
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
         ENABLE OVERLAPPING PAGE STRUCTURE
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

    /* Render each adjacent pair from the same scroll position.
       The navbar stays on the original landing layer above this section. */
    function renderEditorial() {
      const raw = Math.max(
        0,
        Math.min(panels.length - 1, state.editorialProgress),
      );
      // Browser scroll offsets are pixel-rounded; treat sub-pixel stop errors
      // as the exact endpoint to avoid a residual sliver of the next panel.
      const nearest = Math.round(raw);
      const segmentPixels = Math.max(1, stage.clientHeight * config.distance);
      const p =
        Math.abs(raw - nearest) * segmentPixels <= config.tolerance
          ? nearest
          : raw;
      const lowerIndex = Math.min(panels.length - 2, Math.floor(p));
      const upperIndex = lowerIndex + 1;
      const v = clamp(p - lowerIndex);
      const motion = ABOUT_MOTION.editorialParallax;
      const scale = 1 + (motion.outgoingScale - 1) * v;
      const atStart = v <= 0.00001;
      const atEnd = v >= 0.99999;

      section.style.setProperty(
        "--about-parallax-backdrop",
        lowerIndex === 0 ? "#1008bd" : "#f0eff9",
      );
      panels.forEach((panel, index) => {
        const isLower = index === lowerIndex;
        const isUpper = index === upperIndex;
        const visible = (isLower && !atEnd) || (isUpper && !atStart);
        panel.style.visibility = visible ? "visible" : "hidden";
        panel.style.zIndex = String(index + 1);
        panel.style.transform =
          isLower && !atStart && !atEnd
            ? `translate3d(${-motion.outgoingTranslate * v}%, 0, 0) scale(${scale})`
            : isUpper && !atEnd
              ? `translate3d(${motion.incomingTranslate * (1 - v)}%, 0, 0)`
              : "none";
        panel.style.boxShadow =
          isUpper && !atStart && !atEnd
            ? "-18px 0 45px rgba(16, 27, 69, 0.10)"
            : "none";
      });
      const covered = p >= 0.99999;
      if (stage.hasAttribute("data-about-covered") !== covered) {
        stage.toggleAttribute("data-about-covered", covered);
      }
    }

    renderEditorial();

    /* =================================
         ORIGINAL CURTAIN EASING
      ================================= */

    const surfaceEase = gsap.parseEase(ABOUT_MOTION.surface.ease);

    /* =================================
         ORIGINAL CURVED SURFACE RENDERER

         Existing shape and movement
         remain unchanged.
      ================================= */

    function renderSurface() {
      const progress = clamp(state.progress);

      const surface = ABOUT_MOTION.surface;

      /* Complete homepage */

      if (progress <= 0.00001) {
        track!.style.setProperty(
          "--ayush-home-mask",

          "inset(0%)",
        );

        return;
      }

      /* Complete About Us */

      if (progress >= 0.99999) {
        track!.style.setProperty(
          "--ayush-home-mask",

          "inset(0% 0% 100% 0%)",
        );

        return;
      }

      /* Responsive curtain curvature */

      const amplitude =
        track!.clientWidth <= 600 ? surface.mobileAmplitude : surface.amplitude;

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

      track!.style.setProperty(
        "--ayush-home-mask",

        `polygon(${points.join(", ")})`,
      );
    }

    /* =================================
         INITIAL VISUAL STATES
      ================================= */

    renderSurface();

    gsap.set(background, {
      scale: ABOUT_MOTION.background.initialScale,

      y: 0,

      yPercent: ABOUT_MOTION.background.initialY,

      transformOrigin: "center center",

      force3D: true,
    });

    gsap.set(headingWords, {
      y: 0,

      yPercent: ABOUT_MOTION.heading.distance,

      force3D: true,
    });

    gsap.set(signature, {
      y: ABOUT_MOTION.signature.distance,

      autoAlpha: 0,
    });

    /* =================================
         MASTER CURTAIN TIMELINE

         ScrollTrigger only observes
         the actual scroll position.

         No built-in snap.
         No additional smoothing.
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

    /* =================================
         01 — CURVED CURTAIN REVEAL
      ================================= */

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

    /* =================================
         02 — BACKGROUND PARALLAX
      ================================= */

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

    /* =================================
         03 — ABOUT US HEADING REVEAL
      ================================= */

    timeline.to(
      headingWords,
      {
        y: 0,

        yPercent: 0,

        duration: ABOUT_MOTION.heading.duration,

        stagger: ABOUT_MOTION.heading.stagger,

        ease: ABOUT_MOTION.heading.ease,
      },

      ABOUT_MOTION.heading.start,
    );

    /* =================================
         04 — VERTICAL SIGNATURE REVEAL
      ================================= */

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

    /* The curtain occupies the first equal-length scroll segment.
       The next two segments use identical reversible editorial parallax. */
    const curtainDuration = timeline.duration();
    timeline.to(
      state,
      {
        editorialProgress: 1,
        duration: curtainDuration,
        ease: "none",
        onUpdate: renderEditorial,
      },
      curtainDuration,
    );
    timeline.to(
      state,
      {
        editorialProgress: 2,
        duration: curtainDuration,
        ease: "none",
        onUpdate: renderEditorial,
      },
      curtainDuration * 2,
    );

    /* =================================
         SINGLE SCROLL CONTROLLER
      ================================= */

    function isControllerAvailable() {
      return (
        !disposed && !document.hidden && !html.classList.contains("is-loading")
      );
    }

    /* =================================
         GET ACTUAL SCROLL BOUNDARIES
      ================================= */

    function getScrollBounds() {
      const trigger = timeline.scrollTrigger;

      if (!trigger) {
        return null;
      }

      const maxScroll = ScrollTrigger.maxScroll(window);

      const start = Math.max(
        0,

        trigger.start,
      );

      const end = Math.min(
        maxScroll,

        trigger.end,
      );

      if (end <= start) {
        return null;
      }

      return {
        start,

        end,

        distance: end - start,
      };
    }

    function getStops() {
      const bounds = getScrollBounds();
      if (!bounds) return null;
      return Array.from({ length: segmentCount + 1 }, (_, index) =>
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
        return index < 0
          ? null
          : { position: stops[index], segment: index - 1 };
      }
      for (let index = stops.length - 1; index >= 0; index--) {
        if (stops[index] < current - config.tolerance) {
          return { position: stops[index], segment: index };
        }
      }
      return null;
    }

    /* =================================
         CHECK WHETHER SCROLL DIRECTION
         BELONGS TO THIS TRANSITION

         Prevent the controller from
         blocking future website sections.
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

      /* Scroll down towards About Us */

      if (direction === 1) {
        return current < bounds.end - tolerance;
      }

      /* Scroll up towards Home */

      return current > bounds.start + tolerance;
    }

    /* =================================
         CLEAR NATIVE SETTLE TIMER
      ================================= */

    function clearSettleTimer() {
      if (settleTimer !== undefined) {
        window.clearTimeout(settleTimer);

        settleTimer = undefined;
      }
    }

    /* =================================
         RESET WHEEL GESTURE
      ================================= */

    function resetWheelGesture() {
      if (wheelTimer !== undefined) {
        window.clearTimeout(wheelTimer);

        wheelTimer = undefined;
      }

      wheelTravel = 0;

      wheelLocked = false;
    }

    /* =================================
         TRACKPAD MOMENTUM PROTECTION

         Continuous wheel events are
         treated as a single gesture.
      ================================= */

    function refreshWheelGesture() {
      if (wheelTimer !== undefined) {
        window.clearTimeout(wheelTimer);
      }

      wheelTimer = window.setTimeout(
        () => {
          wheelTimer = undefined;

          wheelLocked = false;

          wheelTravel = 0;
        },

        config.gestureIdleDelay,
      );
    }

    /* =================================
         STOP ACTIVE TRANSITION

         Used for cleanup, resize and
         explicit navigation actions.
      ================================= */

    function stopTransition() {
      clearSettleTimer();

      const activeTween = scrollTween;

      scrollTween = null;

      activeTween?.kill();
    }

    /* =================================
         AUTOMATIC FULL-PAGE TRANSITION

         A single gesture starts the
         entire GSAP scroll animation.

         Additional wheel input does
         not restart the animation.
      ================================= */

    function transitionTo(direction: ScrollDirection) {
      if (scrollTween || !canTransition(direction)) {
        return;
      }

      const bounds = getScrollBounds();

      if (!bounds) {
        return;
      }

      clearSettleTimer();

      const next = getDestination(direction);
      if (!next) return;
      const destination = next.position;
      const motion =
        next.segment === 0 ? config : ABOUT_MOTION.editorialParallax;
      const duration =
        direction === 1 ? motion.forwardDuration : motion.reverseDuration;

      /* =================================
           GSAP SINGLE SCROLL ANIMATION
        ================================= */

      scrollTween = gsap.to(window, {
        scrollTo: {
          y: destination,

          // Do not let trackpad momentum
          // automatically cancel the tween.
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

          // Synchronize the exact endpoint.
          window.scrollTo(
            0,

            destination,
          );

          ScrollTrigger.update();
        },

        onInterrupt: () => {
          scrollTween = null;
        },
      });
    }

    /* =================================
         PRESERVE NESTED SCROLL AREAS

         Do not hijack navigation menus,
         form inputs or scrollable panels.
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

      /* Preserve horizontal scrolling */

      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
      }

      /* Normalize wheel input */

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

      /* =================================
           LOCK ADDITIONAL SCROLL INPUT

           Prevent repeated transitions
           while GSAP is animating.
        ================================= */

      if (scrollTween || wheelLocked) {
        if (event.cancelable) {
          event.preventDefault();
        }

        wheelLocked = true;

        refreshWheelGesture();

        return;
      }

      /* Allow normal scrolling outside
           the Home / About Us transition. */

      if (!canTransition(direction) || !event.cancelable) {
        return;
      }

      /* Block native intermediate scroll */

      event.preventDefault();

      clearSettleTimer();

      /* Reset accumulation if direction
           changes before activation. */

      if (direction !== wheelDirection) {
        wheelTravel = 0;
      }

      wheelDirection = direction;

      wheelTravel += Math.abs(delta);

      refreshWheelGesture();

      /* Ignore tiny accidental gestures */

      if (wheelTravel < config.wheelThreshold) {
        return;
      }

      /* =================================
           ONE SCROLL = COMPLETE TRANSITION
        ================================= */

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

      /* Preserve horizontal gestures */

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        return;
      }

      if (deltaY === 0) {
        return;
      }

      const direction: ScrollDirection = deltaY > 0 ? 1 : -1;

      if (shouldIgnoreInput(event, direction)) {
        return;
      }

      /* One swipe can only trigger
           one complete transition. */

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
         KEYBOARD SCROLL CONTROLLER

         Preserve accessibility.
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
         NATIVE SCROLL FALLBACK

         Handles manual scrollbar dragging
         and other browser scroll input.

         This is not used for normal
         wheel-controlled transitions.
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

      if (!bounds) {
        return;
      }

      const current = window.scrollY;

      const stops = getStops();
      if (
        !stops ||
        current < bounds.start ||
        current > bounds.end ||
        stops.some((stop) => Math.abs(stop - current) <= config.tolerance)
      )
        return;

      settleTimer = window.setTimeout(
        () => {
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

          if (!currentBounds) {
            return;
          }

          const position = window.scrollY;

          if (
            position <= currentBounds.start ||
            position >= currentBounds.end
          ) {
            return;
          }

          const stops = getStops();
          if (!stops) return;
          const nearest = stops.reduce((best, stop) =>
            Math.abs(stop - position) < Math.abs(best - position) ? stop : best,
          );
          if (Math.abs(nearest - position) <= config.tolerance) return;
          transitionTo(nearest > position ? 1 : -1);
        },

        config.settleDelay,
      );
    }

    function handleNativeScroll() {
      if (disposed || scrollTween) {
        return;
      }

      scheduleNativeSettle();
    }

    /* =================================
         POINTER INTERACTION

         Preserve scrollbar dragging.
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
         EXISTING NAVIGATION COMPATIBILITY

         Allow explicit Home / About
         navigation to interrupt a tween.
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

      // Existing native anchor navigation
      // remains responsible for the click.
    }

    /* =================================
         RESIZE / VISIBILITY HANDLING
      ================================= */

    function handleResize() {
      stopTransition();

      resetWheelGesture();

      touchGesture = null;

      renderSurface();
      renderEditorial();

      scheduleNativeSettle();
    }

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
         REGISTER SCROLL LISTENERS

         passive:false is necessary
         for preventing native wheel
         and touch scrolling.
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

    /* =================================
         INITIAL SCROLL SYNCHRONIZATION
      ================================= */

    ScrollTrigger.refresh();

    scheduleNativeSettle();

    /* =================================
         CLEANUP
      ================================= */

    return () => {
      disposed = true;

      stopTransition();

      resetWheelGesture();

      clearSettleTimer();

      touchGesture = null;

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
      });
      stage.removeAttribute("data-about-covered");
    };
  });

  /* =====================================
     COMPONENT CLEANUP
  ===================================== */

  return () => {
    media.revert();
  };
}
