import { useEffect, useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { ABOUT_SCROLL_SEGMENTS, initializeAboutMotion } from "./about-motion";

import "./aboutUS.css";

gsap.registerPlugin(ScrollTrigger);

/* =========================================
   BACKGROUND VIDEO CONTROLS
========================================= */

const BACKGROUND_VIDEO = {
  playbackSpeed: 1,
};

/* =========================================
   ORIGINAL ANIMATION CONTROLS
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
   UNIT 02 + 03 — FOUNDER

   Updated profile heading and caption.
========================================= */

const FOUNDER_CONTENT = {
  image: "/assets/images/founder.png",

  name: "ANAND UTTAM SONAWANE",

  chapter: "THE FOUNDER",

  headline: ["Our", "Vision"],

  micro: "ANAND UTTAM SONAWANE",

  eyebrow: "A MESSAGE FROM THE FOUNDER",

  statement: ["Built with purpose", "Driven by belief."],

  description:
    "I believe that true excellence is built through experience, integrity and an unwavering commitment to quality. AYUSH represents a vision to bring precision and reliability to pharmaceutical engineering.",

  attribution: "FOUNDER",
};

/* =========================================
   UNIT 04 — OUR COMMITMENT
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
         INITIAL SIGNATURE REVEAL STATES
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
         ORIGINAL SIGNATURE REVEAL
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
         UNIT 04 — ORIGINAL INK REVEAL
      ================================= */

    const commitment = section.querySelector<HTMLElement>(".about-unit-three");

    let commitmentPlayed = false;

    const commitmentAnimation = gsap.timeline({
      paused: true,

      defaults: {
        overwrite: "auto",
      },
    });

    if (commitment) {
      const lines = Array.from(
        commitment.querySelectorAll<HTMLElement>(".about-ink-line"),
      );

      gsap.set(lines, {
        "--ink-progress": "0%",
      });

      const ink = {
        "--ink-progress": "100%",
        duration: INTRO_MOTION.ink.duration,
        stagger: INTRO_MOTION.ink.stagger,
        ease: INTRO_MOTION.ink.ease,
      };

      const titles = Array.from(
        commitment.querySelectorAll<HTMLElement>("h2 .about-ink-line"),
      );

      const subtitles = Array.from(
        commitment.querySelectorAll<HTMLElement>("h3 .about-ink-line"),
      );

      const descriptions = Array.from(
        commitment.querySelectorAll<HTMLElement>(
          ".about-editorial-description .about-ink-line",
        ),
      );

      if (titles.length) {
        commitmentAnimation.to(titles, ink, 0);
      }

      if (subtitles.length) {
        commitmentAnimation.to(subtitles, ink, 0);
      }

      if (descriptions.length) {
        commitmentAnimation.to(descriptions, ink, INTRO_MOTION.ink.stagger * 2);
      }
    }

    /* =================================
         SCROLL SYNCHRONIZATION

         0 = Homepage
         1 = About Us
         2 = Founder introduction
         3 = Founder profile
         4 = Commitment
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

      const stop = ABOUT_SCROLL_SEGMENTS;

      const arrived = position >= stop - 0.4 && position <= stop + 0.4;

      const covered =
        position <= stop - 1 + 0.005 || position >= stop + 1 - 0.005;

      if (arrived && !commitmentPlayed) {
        commitmentPlayed = true;

        commitmentAnimation.play();
      } else if (covered && commitmentPlayed) {
        commitmentPlayed = false;

        commitmentAnimation.pause(0);
      }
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

      commitmentAnimation.progress(1).pause();
    }

    return () => {
      observer.kill();
      timeline.kill();
      commitmentAnimation.kill();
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
     INITIALIZATION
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
       START AND STOP ANIMATIONS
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
       CLEANUP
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
          UNIT 01 — ABOUT US
      ================================= */}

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
        </div>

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
          UNIT 02 + 03 — SHARED FOUNDER

          One physical panel.
          Two logical scroll positions.
      ================================= */}

      <section
        className="about-editorial-unit about-unit-two founder-stage"
        aria-label="The Founder"
      >
        <div className="founder-dark-canvas" aria-hidden="true" />

        <div className="founder-white-canvas" aria-hidden="true" />

        <div className="founder-photo-panel" aria-hidden="true" />

        {/* =================================
            UNIT 02 — FOUNDER COVER
        ================================= */}

        <div className="founder-cover" aria-hidden="true">
          {/* Upper-left pink dot remains hidden */}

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

          {/* Existing oversized heading */}

          <h2 className="founder-cover-heading" aria-label="Meet the Founder">
            <span className="founder-cover-about">MEET</span>

            <span className="founder-cover-title">
              <span className="founder-cover-the">THE</span>

              <span className="founder-cover-word">FOUNDER</span>
            </span>
          </h2>

          {/* =================================
              LEFT GRADIENT BAND

              Pink full stop retained.
          ================================= */}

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

          {/* =================================
              RIGHT GRADIENT BAND

              Only final full stop retained.
          ================================= */}

          <div className="founder-cover-band founder-cover-band-right">
            <span>
              BUILT WITH
              <br />
              PURPOSE
              <br />
              DRIVEN BY
              <br />
              BELIEF
              <span className="founder-punctuation">.</span>
            </span>
          </div>

          {/* =================================
              FOUNDER IDENTITY

              Existing name and designation
              remain unchanged.
          ================================= */}

          <div className="founder-cover-index">
            <p>{FOUNDER_CONTENT.name}</p>

            <div className="founder-cover-designation">
              <span className="founder-rose-dot" aria-hidden="true" />

              {FOUNDER_CONTENT.attribution}
            </div>
          </div>

          {/* Decorative circles remain hidden */}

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
            SHARED PORTRAIT — SINGLE IMAGE

            Existing portrait transition
            remains unchanged.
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
            UNIT 03 — UPDATED FOUNDER PROFILE

            Minimal editorial composition.
        ================================= */}

        <div className="founder-profile">
          {/* =================================
              REMOVED PROFILE HEADER

              03 / THE FOUNDER
              AYUSH PHARMA & ENGINEERING

              Hidden wrappers retained for
              animation compatibility.
          ================================= */}

          <header
            className="founder-profile-header"
            hidden
            aria-hidden="true"
            style={{ display: "none" }}
          >
            <span>
              <span className="founder-rose-dot" />
              03 / THE FOUNDER
            </span>

            <span className="founder-profile-header-company">
              AYUSH PHARMA &amp; ENGINEERING
            </span>
          </header>

          <div className="founder-profile-content">
            {/* =================================
                REMOVED UPPER DESIGNATION

                Pink dot + FOUNDER
            ================================= */}

            <div
              className="founder-profile-role"
              hidden
              aria-hidden="true"
              style={{ display: "none" }}
            >
              <span className="founder-rose-dot" />

              {FOUNDER_CONTENT.attribution}
            </div>

            {/* =================================
                UPDATED MAIN HEADING

                The Visionary
            ================================= */}

            <h2 id="founder-profile-title" className="founder-profile-title">
              {FOUNDER_CONTENT.headline.join(" ")}
            </h2>

            {/* Existing pink quotation mark */}

            <div className="founder-profile-quote" aria-hidden="true">
              “
            </div>

            {/* Existing founder statement */}

            <h3 className="founder-profile-statement">
              {FOUNDER_CONTENT.statement.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h3>

            {/* Existing founder description */}

            <p className="founder-profile-description">
              {FOUNDER_CONTENT.description}
            </p>

            {/* Existing horizontal divider */}

            <div className="founder-profile-divider" aria-hidden="true" />

            {/* =================================
                REMOVED BOTTOM ATTRIBUTION

                Pink dot
                AYUSH PHARMA & ENGINEERING
            ================================= */}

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

          {/* =================================
              UPDATED PORTRAIT CAPTION

              ANAND UTTAM SONAWANE
          ================================= */}

          <div className="founder-portrait-caption">
            {FOUNDER_CONTENT.micro}
          </div>

          {/* =================================
              REMOVED BOTTOM-RIGHT FOOTER

              A MESSAGE FROM THE FOUNDER
          ================================= */}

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
          UNIT 04 — OUR COMMITMENT

          Existing design retained.
      ================================= */}

      <section
        className="about-editorial-unit about-unit-three"
        aria-labelledby="about-unit-three-title"
      >
        <div className="about-editorial-chapter">
          <span>04</span>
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

          <span>OUR COMMITMENT / 04</span>
        </footer>
      </section>
    </section>
  );
}
