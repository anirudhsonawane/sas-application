import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   CURVED CURTAIN REVEAL
   WITH CUSTOM GSAP SCROLL SETTLING
========================================= */

/* =========================================
   MASTER ANIMATION CONTROLS
========================================= */

const ABOUT_MOTION = {
  scroll: {
    distance: 0.85,

    markers: false,
  },

  /* =====================================
     CUSTOM AUTOMATIC SCROLL SNAP
  ===================================== */

  snap: {
    enabled: true,

    // Time after scrolling stops (milliseconds)
    idleDelay: 180,

    // Automatic transition duration (seconds)
    duration: 0.85,

    // 50% determines the destination section
    threshold: 0.5,

    // Smooth acceleration and deceleration
    ease: "power3.inOut",

    // Pixel tolerance for section boundaries
    tolerance: 1,
  },

  /* =====================================
     ORIGINAL CURTAIN REVEAL
  ===================================== */

  surface: {
    amplitude: 0.22,

    mobileAmplitude: 0.12,

    segments: 64,

    duration: 0.85,

    ease: "power1.inOut",
  },

  /* =====================================
     BACKGROUND PARALLAX
  ===================================== */

  background: {
    initialScale: 1.1,

    initialY: 3,

    duration: 0.95,

    ease: "power2.out",
  },

  /* =====================================
     ABOUT US TYPOGRAPHY
  ===================================== */

  heading: {
    start: 0.48,

    duration: 0.36,

    stagger: 0.075,

    distance: 115,

    ease: "power4.out",
  },

  /* =====================================
     COMPANY SIGNATURE
  ===================================== */

  signature: {
    start: 0.65,

    duration: 0.35,

    distance: 18,

    ease: "power3.out",
  },
};

/* =========================================
   ANIMATION ELEMENTS
========================================= */

type AboutMotionElements = {
  section: HTMLElement;

  stage: HTMLElement;

  background: HTMLElement;

  headingWords: HTMLElement[];

  signature: HTMLElement;
};

/* =========================================
   UTILITY
========================================= */

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

/* =========================================
   INITIALIZE ABOUT US MOTION
========================================= */

export function initializeAboutMotion({
  section,
  background,
  headingWords,
  signature,
}: AboutMotionElements) {
  /* =====================================
     REQUIRED PAGE STRUCTURE
  ===================================== */

  const track = section.closest<HTMLElement>(".ayush-cascade-track");

  const homepage = track?.querySelector<HTMLElement>(".landing-page");

  const homeBackground = homepage?.querySelector<HTMLElement>(
    ".landing-background",
  );

  const homeContent = homepage?.querySelector<HTMLElement>(".landing-content");

  if (!track || !homepage || !homeBackground || !homeContent) {
    console.warn("AYUSH: Required curved reveal elements not found.");

    return () => {};
  }

  /* =====================================
     RESPONSIVE GSAP CONTEXT
  ===================================== */

  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    /* =================================
         ANIMATION STATE
      ================================= */

    const state = {
      progress: 0,
    };

    const surfaceEase = gsap.parseEase(ABOUT_MOTION.surface.ease);

    /* =================================
         ENABLE OVERLAPPING PAGE STRUCTURE
      ================================= */

    track.style.setProperty(
      "--ayush-scroll-length",
      `${ABOUT_MOTION.scroll.distance * 100}svh`,
    );

    track.classList.add("ayush-cascade-ready");

    /* =================================
         ORIGINAL CURVED SURFACE RENDERER

         Curtain animation preserved.
      ================================= */

    const renderSurface = () => {
      const progress = clamp(state.progress);

      const config = ABOUT_MOTION.surface;

      /* Initial state */

      if (progress <= 0.00001) {
        track.style.setProperty("--ayush-home-mask", "inset(0%)");

        return;
      }

      /* Completed state */

      if (progress >= 0.99999) {
        track.style.setProperty("--ayush-home-mask", "inset(0% 0% 100% 0%)");

        return;
      }

      /* Responsive curvature */

      const amplitude =
        track.clientWidth <= 600 ? config.mobileAmplitude : config.amplitude;

      const eased = surfaceEase(progress);

      const curvature = Math.sin(Math.PI * eased) * amplitude;

      const baseHeight = 1 - eased;

      /* Generate curved clipping mask */

      const points: string[] = ["0% 0%", "100% 0%"];

      for (let index = config.segments; index >= 0; index--) {
        const x = index / config.segments;

        const wave = Math.sin(Math.PI * x) * curvature;

        const y = clamp(baseHeight - wave);

        points.push(`${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`);
      }

      track.style.setProperty(
        "--ayush-home-mask",
        `polygon(${points.join(", ")})`,
      );
    };

    /* =================================
         INITIAL VISUAL STATE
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
         MASTER ANIMATION TIMELINE

         IMPORTANT:

         No built-in ScrollTrigger snap.

         No additional scrub delay.

         The timeline follows the actual
         scroll position directly.
      ================================= */

    const timeline = gsap.timeline({
      defaults: {
        ease: "none",
      },

      scrollTrigger: {
        id: "ayush-curved-surface",

        trigger: track,

        start: "top top",

        end: "bottom bottom",

        scrub: true,

        invalidateOnRefresh: true,

        markers: ABOUT_MOTION.scroll.markers,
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
         03 — ABOUT US TYPOGRAPHY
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
         04 — COMPANY SIGNATURE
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

    /* =================================
         CUSTOM SCROLL SNAP CONTROLLER
      ================================= */

    let snapTween: gsap.core.Tween | null = null;

    let idleTimer: number | undefined;

    let pointerDown = false;

    let disposed = false;

    /* =================================
         CLEAR SCROLL IDLE TIMER
      ================================= */

    function clearIdleTimer() {
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);

        idleTimer = undefined;
      }
    }

    /* =================================
         CANCEL ACTIVE SNAP ANIMATION
      ================================= */

    function cancelSnap() {
      clearIdleTimer();

      const activeTween = snapTween;

      snapTween = null;

      activeTween?.kill();
    }

    /* =================================
         GET ACTUAL SCROLL BOUNDARIES

         Always use ScrollTrigger's
         measured positions.
      ================================= */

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
         SCHEDULE AUTOMATIC SNAP

         Restart the timer whenever
         the user continues scrolling.
      ================================= */

    function scheduleSnap() {
      clearIdleTimer();

      if (
        disposed ||
        !ABOUT_MOTION.snap.enabled ||
        snapTween ||
        pointerDown ||
        document.hidden ||
        document.documentElement.classList.contains("is-loading")
      ) {
        return;
      }

      idleTimer = window.setTimeout(
        () => {
          idleTimer = undefined;

          settleScroll();
        },

        ABOUT_MOTION.snap.idleDelay,
      );
    }

    /* =================================
         AUTOMATIC SECTION SETTLING

         Below threshold → Home.

         Above threshold → About Us.

         Never intentionally rest
         between the two sections.
      ================================= */

    function settleScroll() {
      if (
        disposed ||
        pointerDown ||
        snapTween ||
        !ABOUT_MOTION.snap.enabled ||
        document.hidden ||
        document.documentElement.classList.contains("is-loading")
      ) {
        return;
      }

      const bounds = getScrollBounds();

      if (!bounds) {
        return;
      }

      const { start, end, distance } = bounds;

      const currentScroll = window.scrollY;

      const tolerance = ABOUT_MOTION.snap.tolerance;

      /* Do not snap outside this section */

      if (
        currentScroll < start - tolerance ||
        currentScroll > end + tolerance
      ) {
        return;
      }

      /* Already settled at Home */

      if (Math.abs(currentScroll - start) <= tolerance) {
        return;
      }

      /* Already settled at About Us */

      if (Math.abs(currentScroll - end) <= tolerance) {
        return;
      }

      /* Calculate real scroll progress */

      const progress = clamp((currentScroll - start) / distance);

      /* Determine destination */

      const destination = progress >= ABOUT_MOTION.snap.threshold ? end : start;

      /* =================================
           GSAP AUTOMATIC SCROLL COMPLETION
        ================================= */

      snapTween = gsap.to(window, {
        scrollTo: {
          y: destination,

          autoKill: true,

          onAutoKill: () => {
            snapTween = null;

            scheduleSnap();
          },
        },

        duration: ABOUT_MOTION.snap.duration,

        ease: ABOUT_MOTION.snap.ease,

        overwrite: "auto",

        onUpdate: () => {
          ScrollTrigger.update();
        },

        onComplete: () => {
          snapTween = null;

          ScrollTrigger.update();
        },
      });
    }

    /* =================================
         NATIVE SCROLL EVENT

         Ignore scroll events generated
         by our own GSAP snap tween.
      ================================= */

    function handleScroll() {
      if (disposed || snapTween) {
        return;
      }

      scheduleSnap();
    }

    /* =================================
         MANUAL WHEEL / TRACKPAD INPUT

         Allow immediate interruption
         of an active snap.
      ================================= */

    function handleWheel(event: WheelEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      cancelSnap();

      scheduleSnap();
    }

    /* =================================
         POINTER INTERACTION

         Preserve scrollbar dragging
         and touchscreen interaction.
      ================================= */

    function handlePointerDown() {
      pointerDown = true;

      cancelSnap();
    }

    function handlePointerUp() {
      pointerDown = false;

      scheduleSnap();
    }

    /* =================================
         KEYBOARD SCROLLING
      ================================= */

    function handleKeyDown(event: KeyboardEvent) {
      const scrollKeys = [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        " ",
      ];

      if (scrollKeys.includes(event.key)) {
        cancelSnap();

        scheduleSnap();
      }
    }

    /* =================================
         WINDOW RESIZE
      ================================= */

    function handleResize() {
      cancelSnap();

      renderSurface();

      scheduleSnap();
    }

    /* =================================
         WINDOW FOCUS / VISIBILITY
      ================================= */

    function handleBlur() {
      pointerDown = false;

      cancelSnap();
    }

    function handleFocus() {
      pointerDown = false;

      scheduleSnap();
    }

    function handleVisibility() {
      if (document.hidden) {
        cancelSnap();
      } else {
        scheduleSnap();
      }
    }

    /* =================================
         REGISTER EVENT LISTENERS
      ================================= */

    window.addEventListener("scroll", handleScroll, { passive: true });

    window.addEventListener("wheel", handleWheel, { passive: true });

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });

    window.addEventListener("pointerup", handlePointerUp, { passive: true });

    window.addEventListener("pointercancel", handlePointerUp, {
      passive: true,
    });

    window.addEventListener("keydown", handleKeyDown);

    window.addEventListener("resize", handleResize, { passive: true });

    window.addEventListener("blur", handleBlur);

    window.addEventListener("focus", handleFocus);

    document.addEventListener("visibilitychange", handleVisibility);

    /* =================================
         INITIAL SCROLL SYNCHRONIZATION
      ================================= */

    ScrollTrigger.refresh();

    scheduleSnap();

    /* =================================
         RESPONSIVE CLEANUP
      ================================= */

    return () => {
      disposed = true;

      cancelSnap();

      window.removeEventListener("scroll", handleScroll);

      window.removeEventListener("wheel", handleWheel);

      window.removeEventListener("pointerdown", handlePointerDown);

      window.removeEventListener("pointerup", handlePointerUp);

      window.removeEventListener("pointercancel", handlePointerUp);

      window.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("resize", handleResize);

      window.removeEventListener("blur", handleBlur);

      window.removeEventListener("focus", handleFocus);

      document.removeEventListener("visibilitychange", handleVisibility);

      track.classList.remove("ayush-cascade-ready");

      track.style.removeProperty("--ayush-home-mask");

      track.style.removeProperty("--ayush-scroll-length");
    };
  });

  /* =====================================
     COMPONENT CLEANUP
  ===================================== */

  return () => {
    media.revert();
  };
}
