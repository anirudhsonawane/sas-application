import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH — DIRECT CASCADE REVEAL
========================================= */

const ABOUT_MOTION = {
  scroll: {
    distance: 1,
    scrub: 0.85,
    markers: false,
  },

  panels: {
    count: 5,

    duration: 0.6,

    stagger: 0.075,

    ease: "power3.inOut",
  },

  background: {
    scale: 1.08,

    yPercent: 3,

    duration: 0.9,
  },

  heading: {
    start: 0.58,

    duration: 0.32,

    stagger: 0.08,

    distance: 115,

    ease: "power4.out",
  },

  signature: {
    start: 0.72,

    duration: 0.28,

    distance: 18,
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
   INITIALIZE DIRECT CASCADE
========================================= */

export function initializeAboutMotion({
  section,
  background,
  headingWords,
  signature,
}: AboutMotionElements) {
  const track = section.closest<HTMLElement>(".ayush-cascade-track");

  const homepage = track?.querySelector<HTMLElement>(".landing-page");

  const homeBackground = homepage?.querySelector<HTMLElement>(
    ".landing-background",
  );

  const homeContent = homepage?.querySelector<HTMLElement>(".landing-content");

  if (!track || !homepage || !homeBackground || !homeContent) {
    return () => {};
  }

  const media = gsap.matchMedia();

  media.add(
    "(prefers-reduced-motion: no-preference) and (min-height: 600px)",

    () => {
      const state = {
        progress: 0,
      };

      const panelEase = gsap.parseEase(ABOUT_MOTION.panels.ease);

      /* =====================================
         ENABLE OVERLAPPING SECTIONS
      ===================================== */

      track.style.setProperty(
        "--ayush-scroll-length",
        `${ABOUT_MOTION.scroll.distance * 100}svh`,
      );

      track.classList.add("ayush-cascade-ready");

      /* =====================================
         DYNAMIC CASCADE MASK

         The homepage remains visible
         above the animated boundary.

         About Us is already positioned
         directly underneath it.
      ===================================== */

      function renderCascade() {
        const p = clamp(state.progress);

        const { count, duration, stagger } = ABOUT_MOTION.panels;

        if (!track) return;

        if (p <= 0) {
          track.style.setProperty("--ayush-home-mask", "inset(0%)");

          return;
        }

        if (p >= 1) {
          track.style.setProperty("--ayush-home-mask", "inset(0% 0% 100% 0%)");

          return;
        }

        const heights: number[] = [];

        for (let index = 0; index < count; index++) {
          const localProgress = clamp((p - index * stagger) / duration);

          const eased = panelEase(localProgress);

          heights.push(100 * (1 - eased));
        }

        /* Generate the stepped polygon */

        const points = ["0% 0%", "100% 0%"];

        for (let index = count - 1; index >= 0; index--) {
          const left = (index / count) * 100;

          const right = ((index + 1) / count) * 100;

          const height = heights[index];

          points.push(`${right}% ${height}%`);

          points.push(`${left}% ${height}%`);
        }

        track.style.setProperty(
          "--ayush-home-mask",
          `polygon(${points.join(", ")})`,
        );
      }

      renderCascade();

      /* =====================================
         INITIAL ABOUT US BACKGROUND
      ===================================== */

      gsap.set(background, {
        scale: ABOUT_MOTION.background.scale,

        yPercent: ABOUT_MOTION.background.yPercent,

        transformOrigin: "center center",
      });

      /* =====================================
         INITIAL TYPOGRAPHY
      ===================================== */

      gsap.set(headingWords, {
        y: 0,

        yPercent: ABOUT_MOTION.heading.distance,
      });

      gsap.set(signature, {
        y: ABOUT_MOTION.signature.distance,

        autoAlpha: 0,
      });

      /* =====================================
         MASTER SCROLL TIMELINE

         CSS handles the sticky viewport.
         GSAP handles animation progress.

         No separate pin spacer.
         No opaque transition panels.
      ===================================== */

      const timeline = gsap.timeline({
        defaults: {
          ease: "none",
        },

        scrollTrigger: {
          id: "ayush-direct-cascade",

          trigger: track,

          start: "top top",

          end: "bottom bottom",

          scrub: ABOUT_MOTION.scroll.scrub,

          invalidateOnRefresh: true,

          markers: ABOUT_MOTION.scroll.markers,
        },
      });

      /* =====================================
         01 — DIRECT PAGE REVEAL
      ===================================== */

      timeline.to(
        state,
        {
          progress: 1,

          duration: 1,

          ease: "none",

          onUpdate: renderCascade,
        },
        0,
      );

      /* =====================================
         02 — BACKGROUND PARALLAX
      ===================================== */

      timeline.to(
        background,
        {
          scale: 1,

          yPercent: 0,

          duration: ABOUT_MOTION.background.duration,

          ease: "power2.out",
        },
        0,
      );

      /* =====================================
         03 — ABOUT US TYPOGRAPHY
      ===================================== */

      timeline.to(
        headingWords,
        {
          yPercent: 0,

          duration: ABOUT_MOTION.heading.duration,

          stagger: ABOUT_MOTION.heading.stagger,

          ease: ABOUT_MOTION.heading.ease,
        },
        ABOUT_MOTION.heading.start,
      );

      /* =====================================
         04 — COMPANY SIGNATURE
      ===================================== */

      timeline.to(
        signature,
        {
          y: 0,

          autoAlpha: 1,

          duration: ABOUT_MOTION.signature.duration,

          ease: "power3.out",
        },
        ABOUT_MOTION.signature.start,
      );

      /* =====================================
         RESPONSIVE CLEANUP
      ===================================== */

      return () => {
        track.classList.remove("ayush-cascade-ready");

        track.style.removeProperty("--ayush-home-mask");

        track.style.removeProperty("--ayush-scroll-length");
      };
    },
  );

  ScrollTrigger.refresh();

  return () => {
    media.revert();
  };
}
