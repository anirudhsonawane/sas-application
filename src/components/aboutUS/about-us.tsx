import { useEffect, useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { ABOUT_SCROLL_SEGMENTS, initializeAboutMotion } from "./about-motion";

import Services from "../services/services";

import CompanyOverview from "../companyOverview/company-overview";

import Methodology from "../methodology/methodology";

import "./aboutUS.css";
import "./about-content.css";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   BACKGROUND VIDEO CONTROLS
========================================= */

const BACKGROUND_VIDEO = {
  playbackSpeed: 1,
};

/* =========================================
   ORIGINAL SIGNATURE REVEAL
========================================= */

const INTRO_MOTION = {
  trigger: {
    startProgress: 0.6,
    resetProgress: 0.15,
  },
};

const SIGNATURE_REVEAL = {
  duration: 2.4,
  ease: "power2.out",
};

/* =========================================
   ABOUT US 01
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
   ABOUT US 02

   EDITORIAL ASYMMETRY
========================================= */

const COMPANY_DETAILS = {
  manifesto: [
    {
      text: "BUILT ON",
      blue: false,
      punctuation: false,
    },
    {
      text: "EXPERIENCE",
      blue: false,
      punctuation: true,
    },
    {
      text: "DRIVEN BY",
      blue: true,
      punctuation: false,
    },
    {
      text: "PRECISION",
      blue: true,
      punctuation: true,
    },
  ],

  eyebrow: "OUR APPROACH",

  subtitle: "Supporting critical pharmaceutical environments",

  description:
    "We combine technical expertise and practical experience in pharmaceutical validation, specialising in airflow visualisation and aseptic process simulation.",

  additionalDescription:
    "Our approach is defined by quality, consistency and attention to detail in every assignment.",

  caption: "QUALITY IN EVERY PROCESS.",
};

/* =========================================
   EXISTING FOUNDER CONTENT
========================================= */

const FOUNDER_CONTENT = {
  image: "/assets/images/founder.png",

  name: "ANAND UTTAM SONAWANE",

  chapter: "THE FOUNDER",

  headline: ["Our", "Vision"],

  micro: "ANAND UTTAM SONAWANE",

  eyebrow: "A MESSAGE FROM THE FOUNDER",

  statement: ["Built with experience", "Driven by belief."],

  description:
    "I believe that true excellence is built through experience, integrity and an unwavering commitment to quality. AYUSH represents a vision to bring precision and reliability to pharmaceutical engineering.",

  attribution: "FOUNDER",
};

/* =========================================
   ORIGINAL ABOUT US SIGNATURE REVEAL
========================================= */

function initializeIntroMotion(section: HTMLElement, intro: HTMLElement) {
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", () => {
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

    const { duration, ease } = SIGNATURE_REVEAL;

    const time = (fraction: number) => fraction * duration;

    /* =================================
         INITIAL ANIMATION STATES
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
         SIGNATURE REVEAL TIMELINE
      ================================= */

    const timeline = gsap.timeline({
      paused: true,

      defaults: {
        ease,
        overwrite: "auto",
      },
    });

    timeline.to(
      quote,
      {
        autoAlpha: 1,
        yPercent: 0,

        duration: time(0.4),
      },
      time(0.02),
    );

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

    timeline.to(
      divider,
      {
        scaleX: 1,

        opacity: 0.55,

        duration: time(0.42),
      },
      time(0.32),
    );

    timeline.to(
      descriptionLines,
      {
        "--ink-progress": "100%",

        duration: time(0.43),

        stagger: time(0.065),
      },
      time(0.44),
    );

    timeline.to(
      attribution,
      {
        autoAlpha: 1,
        yPercent: 0,

        duration: time(0.33),
      },
      time(0.67),
    );

    timeline.to(
      dot,
      {
        scale: 1,

        duration: time(0.25),
      },
      time(0.72),
    );

    /* =================================
         PLAYBACK CONTROLLER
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
         MASTER SCROLL SYNCHRONIZATION

         0 = Home
         1 = About Us 01
         2 = About Us 02
         3 = Our Services
         4 = Why Choose Us
         5 = Founder Introduction
         6 = Founder Profile
         7 = Our Methodology
      ================================= */

    function syncProgress(progress: number) {
      const position = progress * ABOUT_SCROLL_SEGMENTS;

      if (position >= INTRO_MOTION.trigger.startProgress && position <= 1.4) {
        playIntro();
      } else if (
        position <= INTRO_MOTION.trigger.resetProgress ||
        position >= 1.995
      ) {
        resetIntro();
      }
    }

    /* =================================
         MASTER SCROLL OBSERVER
      ================================= */

    const curtain = ScrollTrigger.getById("ayush-layered-parallax");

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
    }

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

  /* =====================================
     INITIALIZE ANIMATIONS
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
       EXISTING BACKGROUND VIDEO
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
        // Existing gradient fallback.
      });
    };

    /* ===================================
       START / STOP ANIMATIONS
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
        if (!entry) return;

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
       COMPLETE CLEANUP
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

  return (
    <section
      ref={sectionRef}
      className="about-page"
      aria-labelledby="about-heading"
    >
      {/* =================================
          ABOUT US 01 + ABOUT US 02

          SHARED ABOUT US STAGE
      ================================= */}

      <div ref={stageRef} className="about-stage">
        {/* ORIGINAL ANIMATED BACKGROUND */}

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

        {/* OFF-WHITE ABOUT US 02 CANVAS */}

        <div className="about-expansion-paper" aria-hidden="true" />

        {/* SHARED ABOUT US CONTENT */}

        <div className="about-content">
          {/* SHARED HEADING */}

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

          {/* =================================
              ABOUT US 01
          ================================= */}

          <div ref={introRef} className="about-intro">
            <span className="about-intro-quote" aria-hidden="true">
              “
            </span>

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

            <div className="about-intro-divider" aria-hidden="true" />

            <p className="about-intro-description">
              {COMPANY_INTRO.description.map((line, index) => (
                <span key={index} className="about-ink-line">
                  {line}{" "}
                </span>
              ))}
            </p>

            <div className="about-intro-attribution">
              <span className="about-intro-dot" aria-hidden="true" />

              <span className="about-intro-company">
                {COMPANY_INTRO.company}
              </span>
            </div>
          </div>

          {/* =================================
              ABOUT US 02

              EDITORIAL ASYMMETRY
          ================================= */}

          <div
            className="about-expansion"
            role="region"
            aria-label="Company information"
          >
            {/* STATIC FALLBACK HEADING */}

            <div className="about-expansion-static-title" aria-hidden="true">
              About Us
            </div>

            <div className="about-expansion-layout">
              {/* LEFT — MANIFESTO */}

              <h3
                className="about-expansion-manifesto"
                aria-label="Built on experience. Driven by precision."
              >
                {COMPANY_DETAILS.manifesto.map((line) => (
                  <span
                    key={line.text}
                    aria-hidden="true"
                    className={[
                      "about-expansion-line",

                      line.blue ? "about-expansion-line-blue" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {line.text}

                    {line.punctuation && (
                      <span className="about-expansion-punctuation">.</span>
                    )}
                  </span>
                ))}
              </h3>

              {/* RIGHT — COMPANY INFORMATION */}

              <div className="about-expansion-information">
                <div className="about-expansion-copy">
                  <span className="about-expansion-eyebrow">
                    {COMPANY_DETAILS.eyebrow}
                  </span>

                  <h3 className="about-expansion-subtitle">
                    {COMPANY_DETAILS.subtitle}

                    <span className="about-expansion-punctuation">.</span>
                  </h3>

                  <div className="about-expansion-divider" aria-hidden="true" />

                  <p className="about-expansion-description">
                    {COMPANY_DETAILS.description}
                  </p>

                  <p className="about-expansion-description">
                    {COMPANY_DETAILS.additionalDescription}
                  </p>

                  <div className="about-expansion-caption">
                    {COMPANY_DETAILS.caption}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ORIGINAL COMPANY AFFILIATION */}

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
          OUR SERVICES

          EXISTING ARCHITECTURAL MOSAIC
      ================================= */}

      <Services />

      {/* =================================
          WHY CHOOSE US

          EXISTING COMPANY STATISTICS
      ================================= */}

      <CompanyOverview />

      {/* =================================
          OUR FOUNDER + FOUNDER PROFILE

          EXISTING SHARED PORTRAIT
      ================================= */}

      <section
        className="about-editorial-unit about-unit-two founder-stage"
        aria-label="The Founder"
      >
        <div className="founder-dark-canvas" aria-hidden="true" />

        <div className="founder-white-canvas" aria-hidden="true" />

        <div className="founder-photo-panel" aria-hidden="true" />

        {/* =================================
            FOUNDER INTRODUCTION
        ================================= */}

        <div className="founder-cover" aria-hidden="true">
          <div
            className="founder-cover-header"
            hidden
            style={{ display: "none" }}
            aria-hidden="true"
          >
            <span className="founder-cover-chapter">
              <span className="founder-rose-dot" />
            </span>
          </div>

          <h2 className="founder-cover-heading" aria-label="Meet the Founder">
            <span className="founder-cover-about">MEET</span>

            <span className="founder-cover-title">
              <span className="founder-cover-the">THE</span>

              <span className="founder-cover-word">FOUNDER</span>
            </span>
          </h2>

          {/* LEFT GRADIENT BAND */}

          <div className="founder-cover-band founder-cover-band-left">
            <span>
              THE VISION
              <br />
              BEHIND
              <br />
              AYUSH PHARMA &amp;
              <br />
              ENGINEERING
              <span className="founder-punctuation">.</span>
            </span>
          </div>

          {/* RIGHT GRADIENT BAND */}

          <div className="founder-cover-band founder-cover-band-right">
            <span>
              BUILT WITH
              <br />
              EXPERIENCE
              <br />
              DRIVEN BY
              <br />
              BELIEF
              <span className="founder-punctuation">.</span>
            </span>
          </div>

          {/* FOUNDER IDENTITY */}

          <div className="founder-cover-index">
            <p>{FOUNDER_CONTENT.name}</p>

            <div className="founder-cover-designation">
              <span className="founder-rose-dot" aria-hidden="true" />

              {FOUNDER_CONTENT.attribution}
            </div>
          </div>

          <div
            className="founder-cover-circles founder-cover-circles-right"
            aria-hidden="true"
            hidden
            style={{ display: "none" }}
          >
            <span />
            <span />
            <span />
          </div>
        </div>

        {/* =================================
            SHARED FOUNDER PORTRAIT
        ================================= */}

        <div className="founder-shared-portrait">
          <img
            src={FOUNDER_CONTENT.image}
            alt="Anand Uttam Sonawane, Founder of AYUSH Pharma and Engineering"
            className="founder-portrait-image"
            loading="eager"
            decoding="async"
            draggable={false}
          />
        </div>

        {/* =================================
            FOUNDER PROFILE
        ================================= */}

        <div className="founder-profile">
          <header
            className="founder-profile-header"
            hidden
            aria-hidden="true"
            style={{ display: "none" }}
          >
            <span>
              <span className="founder-rose-dot" />
              THE FOUNDER
            </span>

            <span className="founder-profile-header-company">
              AYUSH PHARMA &amp; ENGINEERING
            </span>
          </header>

          <div className="founder-profile-content">
            <div
              className="founder-profile-role"
              hidden
              aria-hidden="true"
              style={{ display: "none" }}
            >
              <span className="founder-rose-dot" />

              {FOUNDER_CONTENT.attribution}
            </div>

            <h2 id="founder-profile-title" className="founder-profile-title">
              {FOUNDER_CONTENT.headline.join(" ")}
            </h2>

            <div className="founder-profile-quote" aria-hidden="true">
              “
            </div>

            <h3 className="founder-profile-statement">
              {FOUNDER_CONTENT.statement.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h3>

            <p className="founder-profile-description">
              {FOUNDER_CONTENT.description}
            </p>

            <div className="founder-profile-divider" aria-hidden="true" />

            <div
              className="founder-profile-attribution"
              hidden
              aria-hidden="true"
              style={{ display: "none" }}
            >
              <span className="founder-rose-dot" />
              AYUSH PHARMA &amp; ENGINEERING
            </div>
          </div>

          <div className="founder-portrait-caption">
            {FOUNDER_CONTENT.micro}
          </div>

          <footer
            className="founder-profile-footer"
            hidden
            aria-hidden="true"
            style={{ display: "none" }}
          >
            {FOUNDER_CONTENT.eyebrow}
          </footer>
        </div>
      </section>

      {/* =================================
          NEW — OUR METHODOLOGY

          ASYMMETRIC SIX-STAGE EDITORIAL

          Founder Profile -> Methodology

          Sequential Ink Reveal:
          1.8 seconds in both directions.
      ================================= */}

      <Methodology />

      {/* =================================
          CONTACT US + FOOTER

          Reserved for future implementation.
      ================================= */}
    </section>
  );
}
