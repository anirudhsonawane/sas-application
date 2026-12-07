import { useEffect, useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { initializeAboutMotion } from "./about-motion";

import "./aboutUS.css";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   BACKGROUND VIDEO CONTROLS
========================================= */

const BACKGROUND_VIDEO = {
  playbackSpeed: 1,
};

/* =========================================
   EXISTING PROGRESSIVE INK CONTROLS

   Unit 02 and Unit 03 remain unchanged.
========================================= */

const INTRO_MOTION = {
  trigger: {
    startProgress: 0.6,
    resetProgress: 0.15,
  },

  ink: {
    duration: 2.4,
    stagger: 0.12,
    ease: "power2.inOut",
  },
};

/* =========================================
   NEW SIGNATURE REVEAL

   Only affects the initial About Us content.

   Increase duration to slow down.
   Decrease duration to speed up.
========================================= */

const SIGNATURE_REVEAL = {
  duration: 2.4,
  ease: "power2.out",
};

/* =========================================
   UNIT 01 — COMPANY INTRODUCTION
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
   UNIT 02 — FOUNDER'S MESSAGE
========================================= */

const FOUNDER_CONTENT = {
  chapter: "THE FOUNDER",

  headline: ["Vision.", "Purpose.", "Legacy."],

  micro: "AYUSH / THE VISION BEHIND OUR WORK",

  eyebrow: "A MESSAGE FROM THE FOUNDER",

  statement: ["Built with purpose.", "Driven by belief."],

  description:
    "I believe that true excellence is built through experience, integrity and an unwavering commitment to quality. AYUSH represents a vision to bring precision and reliability to pharmaceutical engineering.",

  attribution: "FOUNDER & MANAGING DIRECTOR",
};

/* =========================================
   UNIT 03 — OUR COMMITMENT
========================================= */

const COMMITMENT_CONTENT = {
  eyebrow: "OUR COMMITMENT",

  headline: ["Quality is", "in the details."],

  tag: "CONSIDERED. CONSISTENT. PRECISE.",

  description:
    "We approach pharmaceutical validation with technical understanding, practical experience and a commitment to the details that matter.",
};

/* =========================================
   SIGNATURE REVEAL + PROGRESSIVE INK
========================================= */

function initializeIntroMotion(section: HTMLElement, intro: HTMLElement) {
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
    /* =================================
         UNIT 01 — ANIMATION ELEMENTS
      ================================= */

    const quote = intro.querySelector<HTMLElement>(".about-intro-quote");

    const headlineWords = Array.from(
      intro.querySelectorAll<HTMLElement>(
        ".about-intro-headline .about-signature-word",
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
      !headlineWords.length ||
      !descriptionLines.length
    ) {
      return;
    }

    /* =================================
         SIGNATURE REVEAL TIME CONTROLS
      ================================= */

    const { duration, ease } = SIGNATURE_REVEAL;

    const time = (fraction: number) => fraction * duration;

    /* =================================
         INITIAL TEXT STATES
      ================================= */

    gsap.set(headlineWords, {
      yPercent: 75,
      autoAlpha: 0,
    });

    gsap.set(descriptionLines, {
      "--ink-progress": "0%",
    });

    gsap.set(quote, {
      autoAlpha: 0,
      yPercent: 12,
    });

    gsap.set(divider, {
      scaleX: 0,
      opacity: 0,
      transformOrigin: "left center",
    });

    gsap.set(attribution, {
      autoAlpha: 0,
      yPercent: 10,
    });

    gsap.set(dot, {
      scale: 0,
      transformOrigin: "center center",
    });

    /* =================================
         MASTER SIGNATURE REVEAL TIMELINE
      ================================= */

    const timeline = gsap.timeline({
      paused: true,

      defaults: {
        ease,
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
        yPercent: 0,
        duration: time(0.4),
      },
      time(0.02),
    );

    /* =================================
         02 — WORD-BY-WORD CONSTRUCTION

         Excellence
         begins
         with
         Experience.
      ================================= */

    timeline.to(
      headlineWords,
      {
        autoAlpha: 1,
        yPercent: 0,

        duration: time(0.45),

        stagger: time(0.095),
      },
      time(0.15),
    );

    /* =================================
         03 — HORIZONTAL DIVIDER SWEEP
      ================================= */

    timeline.to(
      divider,
      {
        scaleX: 1,
        opacity: 0.55,
        duration: time(0.42),
      },
      time(0.32),
    );

    /* =================================
         04 — SOFT PARAGRAPH INK REVEAL
      ================================= */

    timeline.to(
      descriptionLines,
      {
        "--ink-progress": "100%",

        duration: time(0.43),

        stagger: time(0.065),
      },
      time(0.44),
    );

    /* =================================
         05 — COMPANY ATTRIBUTION
      ================================= */

    timeline.to(
      attribution,
      {
        autoAlpha: 1,
        yPercent: 0,

        duration: time(0.33),
      },
      time(0.67),
    );

    /* =================================
         06 — ACCENT DOT
      ================================= */

    timeline.to(
      dot,
      {
        scale: 1,
        duration: time(0.25),
      },
      time(0.72),
    );

    /* =================================
         UNIT 01 PLAYBACK CONTROLLER
      ================================= */

    let hasPlayed = false;

    function playIntro() {
      if (hasPlayed) {
        return;
      }

      hasPlayed = true;

      timeline.play();
    }

    function resetIntro() {
      if (!hasPlayed) {
        return;
      }

      hasPlayed = false;

      timeline.pause(0);
    }

    /* =================================
         EXISTING UNIT 02 AND UNIT 03

         Original Soft Fade-to-Ink.
         No changes to their animations.
      ================================= */

    const chapters = Array.from(
      section.querySelectorAll<HTMLElement>(".about-editorial-unit"),
    ).map((panel) => {
      const lines = Array.from(
        panel.querySelectorAll<HTMLElement>(".about-ink-line"),
      );

      gsap.set(lines, {
        "--ink-progress": "0%",
      });

      const animation = gsap.timeline({
        paused: true,

        defaults: {
          overwrite: "auto",
        },
      });

      const ink = {
        "--ink-progress": "100%",

        duration: INTRO_MOTION.ink.duration,

        stagger: INTRO_MOTION.ink.stagger,

        ease: INTRO_MOTION.ink.ease,
      };

      const titles = Array.from(
        panel.querySelectorAll<HTMLElement>("h2 .about-ink-line"),
      );

      const subtitles = Array.from(
        panel.querySelectorAll<HTMLElement>("h3 .about-ink-line"),
      );

      const descriptions = Array.from(
        panel.querySelectorAll<HTMLElement>(
          ".about-editorial-description .about-ink-line",
        ),
      );

      if (titles.length) {
        animation.to(titles, ink, 0);
      }

      if (subtitles.length) {
        animation.to(subtitles, ink, 0);
      }

      if (descriptions.length) {
        animation.to(descriptions, ink, INTRO_MOTION.ink.stagger * 2);
      }

      return {
        animation,
        played: false,
      };
    });

    /* =================================
         ORIGINAL SCROLL SYNCHRONIZATION
      ================================= */

    function syncProgress(progress: number) {
      const position = progress * (chapters.length + 1);

      if (position >= INTRO_MOTION.trigger.startProgress && position <= 1.4) {
        playIntro();
      } else if (
        position <= INTRO_MOTION.trigger.resetProgress ||
        position >= 1.995
      ) {
        resetIntro();
      }

      chapters.forEach((chapter, index) => {
        const stop = index + 2;

        const arrived = position >= stop - 0.4 && position <= stop + 0.4;

        const covered =
          position <= stop - 1 + 0.005 || position >= stop + 1 - 0.005;

        if (arrived && !chapter.played) {
          chapter.played = true;

          chapter.animation.play();
        } else if (covered && chapter.played) {
          chapter.played = false;

          chapter.animation.pause(0);
        }
      });
    }

    /* =================================
         MASTER SCROLL OBSERVER
      ================================= */

    const curtain = ScrollTrigger.getById("ayush-curved-surface");

    const track = section.closest<HTMLElement>(".ayush-cascade-track");

    let observer: ScrollTrigger;

    if (curtain && track) {
      observer = ScrollTrigger.create({
        id: "ayush-about-progressive-ink",

        trigger: track,

        start: () => curtain.start,

        end: () => curtain.end,

        onUpdate: (self) => {
          syncProgress(self.progress);
        },

        onRefresh: (self) => {
          syncProgress(self.progress);
        },
      });

      syncProgress(observer.progress);
    } else {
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

      chapters.forEach(({ animation }) => {
        animation.progress(1).pause();
      });
    }

    /* =================================
         CLEANUP
      ================================= */

    return () => {
      observer.kill();

      timeline.kill();

      chapters.forEach(({ animation }) => {
        animation.kill();
      });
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

  /* =====================================
     COMPONENT INITIALIZATION
  ===================================== */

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

    /* ===================================
       ORIGINAL BACKGROUND VIDEO
    =================================== */

    video.muted = true;

    video.defaultMuted = true;

    video.playbackRate = BACKGROUND_VIDEO.playbackSpeed;

    const syncVideoPlayback = () => {
      if (
        !isVisible ||
        stage.hasAttribute("data-about-covered") ||
        document.hidden ||
        reducedMotion.matches ||
        html.classList.contains("is-loading")
      ) {
        video.pause();

        return;
      }

      video.play().catch(() => {
        // Existing CSS gradient fallback.
      });
    };

    /* ===================================
       START ANIMATIONS
    =================================== */

    const startAboutMotion = () => {
      if (cleanupMotion || html.classList.contains("is-loading")) {
        return;
      }

      cleanupMotion = initializeAboutMotion({
        section,
        stage,
        background,
        headingWords,
        signature,
      });

      cleanupIntro = initializeIntroMotion(section, intro);
    };

    /* ===================================
       STOP ANIMATIONS
    =================================== */

    const stopAboutMotion = () => {
      cleanupIntro?.();

      cleanupIntro = undefined;

      cleanupMotion?.();

      cleanupMotion = undefined;
    };

    /* ===================================
       PRELOADER SYNCHRONIZATION
    =================================== */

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

    /* ===================================
       SECTION VISIBILITY
    =================================== */

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) {
          return;
        }

        isVisible = entry.isIntersecting;

        syncVideoPlayback();
      },
      {
        threshold: 0,
      },
    );

    visibilityObserver.observe(stage);

    const coveredObserver = new MutationObserver(syncVideoPlayback);

    coveredObserver.observe(stage, {
      attributes: true,

      attributeFilter: ["data-about-covered"],
    });

    document.addEventListener("visibilitychange", syncVideoPlayback);

    reducedMotion.addEventListener("change", syncVideoPlayback);

    startAboutMotion();

    syncVideoPlayback();

    /* ===================================
       COMPONENT CLEANUP
    =================================== */

    return () => {
      visibilityObserver.disconnect();

      coveredObserver.disconnect();

      introObserver.disconnect();

      stopAboutMotion();

      video.pause();

      window.removeEventListener("intro:complete", handleIntroComplete);

      document.removeEventListener("visibilitychange", syncVideoPlayback);

      reducedMotion.removeEventListener("change", syncVideoPlayback);
    };
  }, []);

  /* =====================================
     THREE UNIT ABOUT US STRUCTURE
  ===================================== */

  return (
    <section
      ref={sectionRef}
      className="about-page"
      aria-labelledby="about-heading"
    >
      {/* UNIT 01 — ABOUT US */}

      <div ref={stageRef} className="about-stage">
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

        <div className="about-content">
          {/* LARGE ABOUT US HEADING */}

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

          {/* SIGNATURE REVEAL CONTENT */}

          <div ref={introRef} className="about-intro">
            <span className="about-intro-quote" aria-hidden="true">
              “
            </span>

            {/* WORD-BY-WORD HEADLINE */}

            <h3 className="about-intro-headline">
              {COMPANY_INTRO.headline.map((line, index) => (
                <span key={index} className="about-signature-line">
                  {line.split(" ").map((word, wordIndex) => (
                    <span key={wordIndex}>
                      {wordIndex > 0 ? " " : null}

                      <span className="about-signature-word">{word}</span>
                    </span>
                  ))}{" "}
                </span>
              ))}
            </h3>

            {/* DIVIDER */}

            <div className="about-intro-divider" aria-hidden="true" />

            {/* SOFT INK DESCRIPTION */}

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

        {/* ORIGINAL VERTICAL SIGNATURE */}

        <aside
          className="about-company-signature"
          aria-label="Company affiliation"
        >
          <span ref={signatureRef} className="about-signature-text">
            A sister concern of ANIRUDH DIGITAL STUDIO
          </span>
        </aside>
      </div>

      {/* =================================
          UNIT 02 — THE FOUNDER
          ORIGINAL ASYMMETRIC CANVAS
      ================================= */}

      <section
        className="about-editorial-unit about-unit-two"
        aria-labelledby="about-unit-two-title"
      >
        <div className="about-editorial-chapter">
          <span>02</span>
          {" / "}
          {FOUNDER_CONTENT.chapter}
        </div>

        <div className="about-unit-two-left">
          <h2 id="about-unit-two-title" className="about-unit-two-title">
            {FOUNDER_CONTENT.headline.map((line) => (
              <span key={line} className="about-ink-line">
                {line}{" "}
              </span>
            ))}
          </h2>

          <p className="about-editorial-micro">{FOUNDER_CONTENT.micro}</p>
        </div>

        <div className="about-unit-two-right">
          <div className="about-editorial-eyebrow">
            <span className="about-editorial-dot" aria-hidden="true" />

            {FOUNDER_CONTENT.eyebrow}
          </div>

          <h3 className="about-unit-two-statement">
            {FOUNDER_CONTENT.statement.map((line) => (
              <span key={line} className="about-ink-line">
                {line}{" "}
              </span>
            ))}
          </h3>

          <p className="about-editorial-description">
            <span className="about-ink-line">
              {FOUNDER_CONTENT.description}
            </span>
          </p>

          <div className="about-editorial-divider" aria-hidden="true" />

          <div className="about-editorial-attribution">
            <span className="about-editorial-dot" aria-hidden="true" />

            {FOUNDER_CONTENT.attribution}
          </div>
        </div>

        <footer className="about-editorial-footer">
          <span>AYUSH PHARMA &amp; ENGINEERING</span>

          <span>02</span>
        </footer>
      </section>

      {/* =================================
          UNIT 03 — OUR COMMITMENT
          ORIGINAL EDITORIAL MONOGRAPH
      ================================= */}

      <section
        className="about-editorial-unit about-unit-three"
        aria-labelledby="about-unit-three-title"
      >
        <div className="about-editorial-chapter">
          <span>03</span>
          {" / ABOUT US"}
        </div>

        <div className="about-unit-three-heading">
          <div className="about-editorial-eyebrow">
            <span className="about-editorial-dot" aria-hidden="true" />

            {COMMITMENT_CONTENT.eyebrow}
          </div>

          <h2 id="about-unit-three-title" className="about-unit-three-title">
            <span className="about-ink-line">
              {COMMITMENT_CONTENT.headline[0]}{" "}
            </span>

            <span className="about-ink-line about-editorial-indent">
              {COMMITMENT_CONTENT.headline[1]}
            </span>
          </h2>
        </div>

        <div className="about-unit-three-lower">
          <div className="about-editorial-tag">
            <span className="about-editorial-dot" aria-hidden="true" />

            {COMMITMENT_CONTENT.tag}
          </div>

          <p className="about-editorial-description">
            <span className="about-ink-line">
              {COMMITMENT_CONTENT.description}
            </span>
          </p>
        </div>

        <footer className="about-editorial-footer">
          <span>AYUSH PHARMA &amp; ENGINEERING</span>

          <span>OUR COMMITMENT / 03</span>
        </footer>
      </section>
    </section>
  );
}
