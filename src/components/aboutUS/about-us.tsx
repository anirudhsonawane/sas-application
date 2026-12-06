import { useEffect, useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { initializeAboutMotion } from "./about-motion";

import "./aboutUS.css";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   AYUSH PHARMA & ENGINEERING

   ABOUT US — QUIET LUXURY
   PROGRESSIVE INK ANIMATION
========================================= */

/* =========================================
   BACKGROUND VIDEO CONTROLS
========================================= */

const BACKGROUND_VIDEO = {
  playbackSpeed: 1,
};

/* =========================================
   INTRODUCTION ANIMATION CONTROLS

   Adjust the animation from here.
========================================= */

const INTRO_MOTION = {
  trigger: {
    startProgress: 0.6,

    resetProgress: 0.15,
  },

  ink: {
    duration: 1.8,

    stagger: 0.16,

    ease: "power2.inOut",
  },

  quote: {
    duration: 0.8,

    ease: "power2.out",
  },

  headline: {
    start: 0.15,
  },

  divider: {
    start: 0.65,

    duration: 1.4,

    ease: "power3.out",
  },

  description: {
    start: 1.08,
  },

  attribution: {
    start: 1.6,

    duration: 1.2,

    ease: "power2.out",
  },
};

/* =========================================
   COMPANY INTRODUCTION CONTENT

   Edit your company information here.
========================================= */

const COMPANY_INTRO = {
  headline: ["Excellence begins", "with Experience."],

  description: [
    "Dedicated to airflow visualisation and",
    "aseptic process simulation in the",
    "pharmaceutical industry.",
  ],

  company: "AYUSH PHARMA & ENGINEERING",
};

/* =========================================
   PROGRESSIVE INK ANIMATION

   Independent of the existing curtain
   and scroll snap controller.

   No scroll position is modified here.
========================================= */

function initializeIntroMotion(section: HTMLElement, intro: HTMLElement) {
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    /* =================================
         ANIMATION ELEMENTS
      ================================= */

    const quote = intro.querySelector<HTMLElement>(".about-intro-quote");

    const headlineLines = Array.from(
      intro.querySelectorAll<HTMLElement>(
        ".about-intro-headline .about-ink-line",
      ),
    );

    const descriptionLines = Array.from(
      intro.querySelectorAll<HTMLElement>(
        ".about-intro-description .about-ink-line",
      ),
    );

    const divider = intro.querySelector<HTMLElement>(".about-intro-divider");

    const attribution = intro.querySelector<HTMLElement>(
      ".about-intro-attribution",
    );

    const dot = intro.querySelector<HTMLElement>(".about-intro-dot");

    if (
      !quote ||
      !divider ||
      !attribution ||
      !dot ||
      !headlineLines.length ||
      !descriptionLines.length
    ) {
      return;
    }

    /* =================================
         INITIAL INK STATE

         Text stays in its final position.

         Only the colour-fill percentage
         changes during the animation.
      ================================= */

    const inkLines = [...headlineLines, ...descriptionLines];

    gsap.set(inkLines, {
      "--ink-progress": "0%",
    });

    /* =================================
         INITIAL DECORATIVE ELEMENTS
      ================================= */

    gsap.set(quote, {
      autoAlpha: 0,
    });

    gsap.set(divider, {
      scaleX: 0,

      opacity: 0,

      transformOrigin: "left center",
    });

    gsap.set(attribution, {
      autoAlpha: 0,
    });

    gsap.set(dot, {
      scale: 0,

      transformOrigin: "center center",
    });

    /* =================================
         MASTER PROGRESSIVE INK TIMELINE

         Time-based animation.

         It does not depend on the user
         continuing to scroll.
      ================================= */

    const timeline = gsap.timeline({
      paused: true,

      defaults: {
        overwrite: "auto",
      },
    });

    /* =================================
         01 — PINK QUOTATION MARK
      ================================= */

    timeline.to(
      quote,
      {
        autoAlpha: 1,

        duration: INTRO_MOTION.quote.duration,

        ease: INTRO_MOTION.quote.ease,
      },
      0,
    );

    /* =================================
         02 — MAIN HEADLINE INK REVEAL

         Fills from left to right.
      ================================= */

    timeline.to(
      headlineLines,
      {
        "--ink-progress": "100%",

        duration: INTRO_MOTION.ink.duration,

        stagger: INTRO_MOTION.ink.stagger,

        ease: INTRO_MOTION.ink.ease,
      },

      INTRO_MOTION.headline.start,
    );

    /* =================================
         03 — MINIMAL HORIZONTAL DIVIDER
      ================================= */

    timeline.to(
      divider,
      {
        scaleX: 1,

        opacity: 0.55,

        duration: INTRO_MOTION.divider.duration,

        ease: INTRO_MOTION.divider.ease,
      },

      INTRO_MOTION.divider.start,
    );

    /* =================================
         04 — SUPPORTING COMPANY DESCRIPTION
      ================================= */

    timeline.to(
      descriptionLines,
      {
        "--ink-progress": "100%",

        duration: INTRO_MOTION.ink.duration,

        stagger: INTRO_MOTION.ink.stagger,

        ease: INTRO_MOTION.ink.ease,
      },

      INTRO_MOTION.description.start,
    );

    /* =================================
         05 — COMPANY ATTRIBUTION
      ================================= */

    timeline.to(
      attribution,
      {
        autoAlpha: 1,

        duration: INTRO_MOTION.attribution.duration,

        ease: INTRO_MOTION.attribution.ease,
      },

      INTRO_MOTION.attribution.start,
    );

    /* =================================
         06 — PINK ACCENT DOT
      ================================= */

    timeline.to(
      dot,
      {
        scale: 1,

        duration: 0.65,

        ease: "power3.out",
      },

      INTRO_MOTION.attribution.start + 0.1,
    );

    /* =================================
         ANIMATION PLAYBACK CONTROLLER
      ================================= */

    let hasPlayed = false;

    function playIntro() {
      if (hasPlayed) return;

      hasPlayed = true;

      timeline.play();
    }

    function resetIntro() {
      if (!hasPlayed) return;

      hasPlayed = false;

      timeline.pause(0);
    }

    /* =================================
         SCROLL PROGRESS SYNCHRONIZATION

         Only observes the scroll.

         Does not pin, snap or modify
         the browser scroll position.
      ================================= */

    function syncProgress(progress: number) {
      if (progress >= INTRO_MOTION.trigger.startProgress) {
        playIntro();
      } else if (progress <= INTRO_MOTION.trigger.resetProgress) {
        resetIntro();
      }
    }

    /* =================================
         EXISTING CURVED CURTAIN CONTROLLER
      ================================= */

    const curtain = ScrollTrigger.getById("ayush-curved-surface");

    const track = section.closest<HTMLElement>(".ayush-cascade-track");

    let observer: ScrollTrigger;

    if (curtain && track) {
      /* ===============================
           OVERLAPPING PAGE MODE

           Observe the same scroll range
           as the existing curved curtain.
        =============================== */

      observer = ScrollTrigger.create({
        id: "ayush-about-progressive-ink",

        trigger: track,

        start: "top top",

        end: "bottom bottom",

        onUpdate: (self) => {
          syncProgress(self.progress);
        },

        onRefresh: (self) => {
          syncProgress(self.progress);
        },
      });

      syncProgress(observer.progress);
    } else {
      /* ===============================
           NORMAL SCROLL FALLBACK
        =============================== */

      observer = ScrollTrigger.create({
        id: "ayush-about-progressive-ink",

        trigger: intro,

        start: "top 85%",

        end: "bottom top",

        onEnter: playIntro,

        onEnterBack: playIntro,

        onLeaveBack: resetIntro,
      });

      if (observer.isActive || observer.progress === 1) {
        playIntro();
      }
    }

    /* =================================
         CLEANUP
      ================================= */

    return () => {
      observer.kill();

      timeline.kill();
    };
  });

  return () => {
    media.revert();
  };
}

/* =========================================
   ABOUT US COMPONENT
========================================= */

export default function AboutUs() {
  const sectionRef = useRef<HTMLElement>(null);

  const stageRef = useRef<HTMLDivElement>(null);

  const backgroundRef = useRef<HTMLDivElement>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  const headingRef = useRef<HTMLHeadingElement>(null);

  const signatureRef = useRef<HTMLSpanElement>(null);

  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;

    const stage = stageRef.current;

    const background = backgroundRef.current;

    const video = videoRef.current;

    const heading = headingRef.current;

    const signature = signatureRef.current;

    const intro = introRef.current;

    if (
      !section ||
      !stage ||
      !background ||
      !video ||
      !heading ||
      !signature ||
      !intro
    ) {
      return;
    }

    const headingWords = Array.from(
      heading.querySelectorAll<HTMLElement>(".about-heading-word"),
    );

    const html = document.documentElement;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isVisible = false;

    let cleanupMotion: (() => void) | undefined;

    let cleanupIntro: (() => void) | undefined;

    /* =====================================
       ORIGINAL BACKGROUND VIDEO SETTINGS
    ===================================== */

    video.muted = true;

    video.defaultMuted = true;

    video.playbackRate = BACKGROUND_VIDEO.playbackSpeed;

    /* =====================================
       VIDEO PLAYBACK CONTROLLER
    ===================================== */

    const syncVideoPlayback = () => {
      if (
        !isVisible ||
        document.hidden ||
        reducedMotion.matches ||
        html.classList.contains("is-loading")
      ) {
        video.pause();

        return;
      }

      video.play().catch(() => {
        // Original CSS gradient remains visible.
      });
    };

    /* =====================================
       INITIALIZE ABOUT US ANIMATIONS

       Existing curtain starts first.
       Progressive Ink starts independently.
    ===================================== */

    const startAboutMotion = () => {
      if (cleanupMotion || html.classList.contains("is-loading")) {
        return;
      }

      /* Existing curtain and scroll snap */

      cleanupMotion = initializeAboutMotion({
        section,

        stage,

        background,

        headingWords,

        signature,
      });

      /* New company introduction animation */

      cleanupIntro = initializeIntroMotion(section, intro);
    };

    /* =====================================
       STOP ABOUT US ANIMATIONS
    ===================================== */

    const stopAboutMotion = () => {
      cleanupIntro?.();

      cleanupIntro = undefined;

      cleanupMotion?.();

      cleanupMotion = undefined;
    };

    /* =====================================
       PRELOADER SYNCHRONIZATION
    ===================================== */

    const handleIntroComplete = () => {
      startAboutMotion();

      syncVideoPlayback();
    };

    window.addEventListener("intro:complete", handleIntroComplete);

    const introObserver = new MutationObserver(() => {
      if (html.classList.contains("is-loading")) {
        stopAboutMotion();
      } else {
        startAboutMotion();
      }

      syncVideoPlayback();
    });

    introObserver.observe(html, {
      attributes: true,

      attributeFilter: ["class"],
    });

    /* =====================================
       SECTION VISIBILITY
    ===================================== */

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        isVisible = entry.isIntersecting;

        syncVideoPlayback();
      },
      {
        threshold: 0,
      },
    );

    visibilityObserver.observe(stage);

    /* =====================================
       ACCESSIBILITY AND VISIBILITY
    ===================================== */

    document.addEventListener("visibilitychange", syncVideoPlayback);

    reducedMotion.addEventListener("change", syncVideoPlayback);

    startAboutMotion();

    syncVideoPlayback();

    /* =====================================
       CLEANUP
    ===================================== */

    return () => {
      visibilityObserver.disconnect();

      introObserver.disconnect();

      stopAboutMotion();

      video.pause();

      window.removeEventListener("intro:complete", handleIntroComplete);

      document.removeEventListener("visibilitychange", syncVideoPlayback);

      reducedMotion.removeEventListener("change", syncVideoPlayback);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="about-page"
      aria-labelledby="about-heading"
    >
      <div ref={stageRef} className="about-stage">
        {/* =================================
            ORIGINAL ANIMATED BACKGROUND
        ================================= */}

        <div
          ref={backgroundRef}
          className="about-background"
          aria-hidden="true"
        >
          <video
            ref={videoRef}
            className="about-background-video"
            src="/assets/videos/about-background.mp4"
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            tabIndex={-1}
            onPlaying={(event) => {
              event.currentTarget.classList.add("about-video-ready");
            }}
            onError={(event) => {
              event.currentTarget.classList.remove("about-video-ready");
            }}
          />
        </div>

        {/* =================================
            ABOUT US MAIN CONTENT
        ================================= */}

        <div className="about-content">
          {/* ===============================
              ORIGINAL ABOUT US HEADING
          =============================== */}

          <h2
            ref={headingRef}
            id="about-heading"
            className="about-heading"
            aria-label="About Us"
          >
            <span className="about-heading-mask" aria-hidden="true">
              <span className="about-heading-word">About</span>
            </span>

            <span className="about-heading-mask" aria-hidden="true">
              <span className="about-heading-word">Us</span>
            </span>
          </h2>

          {/* ===============================
              QUIET LUXURY

              RIGHT-SIDE COMPANY INTRODUCTION
          =============================== */}

          <div ref={introRef} className="about-intro">
            {/* PINK QUOTATION MARK */}

            <span className="about-intro-quote" aria-hidden="true">
              “
            </span>

            {/* MAIN COMPANY STATEMENT */}

            <h3 className="about-intro-headline">
              {COMPANY_INTRO.headline.map((line, index) => (
                <span key={index} className="about-ink-line">
                  {line}{" "}
                </span>
              ))}
            </h3>

            {/* MINIMAL DIVIDER */}

            <div className="about-intro-divider" aria-hidden="true" />

            {/* COMPANY DESCRIPTION */}

            <p className="about-intro-description">
              {COMPANY_INTRO.description.map((line, index) => (
                <span key={index} className="about-ink-line">
                  {line}{" "}
                </span>
              ))}
            </p>

            {/* COMPANY ATTRIBUTION */}

            <div className="about-intro-attribution">
              <span className="about-intro-dot" aria-hidden="true" />

              <span className="about-intro-company">
                {COMPANY_INTRO.company}
              </span>
            </div>
          </div>
        </div>

        {/* =================================
            ORIGINAL VERTICAL SIGNATURE
        ================================= */}

        <aside
          className="about-company-signature"
          aria-label="Company affiliation"
        >
          <span ref={signatureRef} className="about-signature-text">
            A sister concern of ANIRUDH DIGITAL STUDIO
          </span>
        </aside>
      </div>
    </section>
  );
}
