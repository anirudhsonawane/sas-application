import { gsap } from "gsap";

/* =========================================
   MASTER KINETIC INTRO CONTROLS
========================================= */

export const KINETIC_INTRO = {
  /* Total duration */

  duration: 3.2,

  /* Initial wordmark scale */

  initialScale: 0.67,

  /* Individual letter reveal */

  letterDuration: 0.65,
  letterStagger: 0.043,

  /* Typography movement */

  settleStart: 1.2,
  settleDuration: 1.36,

  /* Homepage content reveal */

  contentStart: 1.79,
  contentDuration: 0.82,
  contentStagger: 0.118,
};

/* =========================================
   INITIALIZE LANDING MOTION

   Animate the actual homepage wordmark
   using measured FLIP-style geometry.

   No duplicated typography.
   No canvas.
   No background replacement.
========================================= */

export function initializeLandingMotion(
  page: HTMLElement,
  onComplete: () => void,
) {
  /* =======================================
     ACTUAL HOMEPAGE WORDMARK
  ======================================= */

  const wordmark = page.querySelector<HTMLElement>(".landing-kinetic-wordmark");

  if (!wordmark) {
    throw new Error("Kinetic wordmark not found.");
  }

  /* Individual letter elements. */

  const letters = Array.from(
    wordmark.querySelectorAll<HTMLElement>(".landing-kinetic-letter"),
  );

  /* =======================================
     HOMEPAGE REVEAL ORDER
  ======================================= */

  const content = [
    ".landing-navbar",
    ".landing-editorial-eyebrow",
    ".landing-editorial-headline",
    ".landing-editorial-cta",
    ".landing-editorial-scroll",
  ].flatMap((selector) => {
    const element = page.querySelector<HTMLElement>(selector);

    return element ? [element] : [];
  });

  /* =======================================
     CALCULATE THE FINAL POSITION

     Measure the wordmark at its normal
     homepage position before animating.
  ======================================= */

  const bounds = wordmark.getBoundingClientRect();

  const hero = page.getBoundingClientRect();

  /* Horizontal movement. */

  const dx = hero.left + hero.width / 2 - (bounds.left + bounds.width / 2);

  /* Vertical movement. */

  const dy = hero.top + hero.height / 2 - (bounds.top + bounds.height / 2);

  const config = KINETIC_INTRO;

  let timeline: gsap.core.Timeline;

  /* =======================================
     GSAP CONTEXT

     Revert only intro-owned animation
     properties after the animation ends.
  ======================================= */

  const context = gsap.context(() => {
    /* =====================================
       INITIAL WORDMARK STATE
    ===================================== */

    gsap.set(wordmark, {
      x: dx,
      y: dy,
      scale: config.initialScale,
    });

    /* Letters start below their masks. */

    gsap.set(letters, {
      yPercent: 115,
    });

    /* Hide remaining homepage content. */

    gsap.set(content, {
      opacity: 0,
      y: 18,
    });

    /* =====================================
       MASTER TIMELINE
    ===================================== */

    timeline = gsap.timeline({
      paused: true,
      onComplete,
    });

    /* =====================================
       PHASE 01

       KINETIC LETTER REVEAL
    ===================================== */

    timeline.to(
      letters,
      {
        yPercent: 0,

        duration: config.letterDuration,

        stagger: config.letterStagger,

        ease: "power4.out",
      },
      0.07,
    );

    /* =====================================
       PHASE 02

       EXPAND AND SETTLE
    ===================================== */

    timeline.to(
      wordmark,
      {
        x: 0,

        y: 0,

        scale: 1,

        duration: config.settleDuration,

        ease: "power4.inOut",
      },
      config.settleStart,
    );

    /* =====================================
       PHASE 03

       REVEAL THE HOMEPAGE CONTENT
    ===================================== */

    timeline.to(
      content,
      {
        opacity: 1,

        y: 0,

        duration: config.contentDuration,

        stagger: config.contentStagger,

        ease: "power3.out",
      },
      config.contentStart,
    );

    /* Maintain the approved overall duration. */

    timeline.to(
      {},
      {
        duration: 0.01,
      },
      config.duration - 0.01,
    );
  }, page);

  /* =======================================
     PRELOADER CONTROLLER
  ======================================= */

  return {
    play: () => timeline.play(0),

    dispose: () => {
      timeline?.kill();

      context.revert();
    },
  };
}
