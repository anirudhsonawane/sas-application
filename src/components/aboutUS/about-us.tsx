import { useEffect, useRef } from "react";

import { initializeAboutMotion } from "./about-motion";

import "./aboutUS.css";

/* =========================================
   BACKGROUND VIDEO CONTROLS
========================================= */

const BACKGROUND_VIDEO = {
  playbackSpeed: 1,
};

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

  useEffect(() => {
    const section = sectionRef.current;

    const stage = stageRef.current;

    const background = backgroundRef.current;

    const video = videoRef.current;

    const heading = headingRef.current;

    const signature = signatureRef.current;

    if (!section || !stage || !background || !video || !heading || !signature) {
      return;
    }

    const headingWords = Array.from(
      heading.querySelectorAll<HTMLElement>(".about-heading-word"),
    );

    const html = document.documentElement;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isVisible = false;

    let cleanupMotion: (() => void) | undefined;

    /* =====================================
       VIDEO SETTINGS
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
        // CSS gradient remains visible.
      });
    };

    /* =====================================
       START CASCADE AFTER PRELOADER
    ===================================== */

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
    };

    /* =====================================
       STOP CASCADE
    ===================================== */

    const stopAboutMotion = () => {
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
       ACCESSIBILITY & VISIBILITY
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
        {/* ANIMATED BACKGROUND */}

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

        {/* ABOUT US HEADING */}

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
        </div>

        {/* VERTICAL COMPANY SIGNATURE */}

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
