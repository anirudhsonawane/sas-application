import { useLayoutEffect, useRef } from "react";

import { LandingMenu } from "./landing-menu";
import { useLandingHover } from "./landing-hover";
import { useLandingScroll } from "./landing-scroll";

import "./landing-pg.css";
import "./landing-scroll.css";
import "./landing-hero.css";

/* =========================================
   ORIGINAL NAVIGATION
========================================= */

const navigation = [
  { label: "about", href: "#about" },
  { label: "services", href: "#services" },
  { label: "our experts", href: "#experts" },
  { label: "contact us", href: "#contact" },
];

/* =========================================
   AYUSH PHARMA & ENGINEERING
   EDITORIAL LANDING PAGE
========================================= */

export function LandingPage() {
  const pageRef = useRef<HTMLElement>(null);

  const wordmarkRef = useRef<HTMLDivElement>(null);

  /* Existing GSAP navbar animations. */

  useLandingHover(pageRef);
  useLandingScroll(pageRef);

  /* =======================================
     RESPONSIVE WORDMARK FITTING

     Fit typography to the available width
     without stretching individual letters.
  ======================================= */

  useLayoutEffect(() => {
    const page = pageRef.current;

    const wordmark = wordmarkRef.current;

    if (!page || !wordmark) return;

    const fitWordmark = () => {
      const styles = getComputedStyle(wordmark);

      const inset = parseFloat(styles.left) || 0;

      const width = wordmark.offsetWidth;

      const fontSize = parseFloat(styles.fontSize);

      const available = page.clientWidth - 2 * inset;

      if (width <= 0 || available <= 0 || !fontSize) {
        return;
      }

      const fittedSize = Math.min(
        (fontSize * available) / width,

        page.clientHeight * 0.28,
      );

      if (Math.abs(fittedSize - fontSize) > 0.3) {
        wordmark.style.fontSize = `${fittedSize}px`;
      }
    };

    fitWordmark();

    const observer = new ResizeObserver(fitWordmark);

    observer.observe(page);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={pageRef}
      className="landing-page"
      id="home"
      aria-label="Ayush Pharma and Engineering"
    >
      {/* ORIGINAL BLUE BACKGROUND */}

      <div className="landing-background" aria-hidden="true" />

      {/* ===================================
          ORIGINAL NAVBAR — UNCHANGED
      =================================== */}

      <header className="landing-navbar">
        {/* AP LOGO */}

        <a
          href="#home"
          className="landing-brand"
          aria-label="Ayush Pharma and Engineering home"
        >
          <img
            src="/assets/brand/ap-white.png"
            alt=""
            className="landing-brand-logo"
            draggable={false}
          />

          {/* COMPANY NAME HOVER */}

          <span className="landing-brand-reveal" aria-hidden="true">
            <span className="landing-brand-divider" />

            <span className="landing-brand-text">
              <span className="landing-brand-name-mask">
                <span className="landing-brand-name">Ayush</span>
              </span>

              <span className="landing-brand-subtitle-mask">
                <span className="landing-brand-subtitle">
                  Pharma &amp; Engineering
                </span>
              </span>
            </span>
          </span>
        </a>

        {/* DESKTOP NAVIGATION */}

        <nav className="landing-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="landing-nav-link"
              aria-label={item.label}
            >
              <span className="nav-roll-text" aria-hidden="true">
                {Array.from(item.label).map((letter, index) => (
                  <span key={index} className="nav-roll-mask">
                    <span
                      className="nav-roll-letter"
                      data-letter={letter === " " ? "\u00A0" : letter}
                      style={{
                        transitionDelay: `calc(${index} * var(--nav-roll-stagger))`,
                      }}
                    >
                      {letter === " " ? "\u00A0" : letter}
                    </span>
                  </span>
                ))}
              </span>
            </a>
          ))}
        </nav>

        {/* EXISTING HAMBURGER MENU */}

        <LandingMenu navigation={navigation} />
      </header>

      {/* ===================================
          NEW EDITORIAL HERO

          landing-content preserves the
          existing curved scroll transition.
      =================================== */}

      <div className="landing-content landing-editorial">
        {/* MAIN COPY */}

        <div className="landing-editorial-copy">
          <p className="landing-editorial-eyebrow">
            Built on expertise. Driven by excellence.
          </p>

          <h1 className="landing-editorial-headline">
            Expertise in Airflow Visualisation and Aseptic Process Simulation.
          </h1>

          {/* COLLABORATION BUTTON */}

          <a className="landing-editorial-cta" href="#contact">
            Let’s Collaborate
            <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* SCROLL INDICATOR */}

        <a className="landing-editorial-scroll" href="#about">
          (Scroll for more)
        </a>

        {/* =================================
            PERSISTENT KINETIC WORDMARK

            Only one wordmark exists.

            The intro moves this exact element
            into its final homepage position.
        ================================= */}

        <div
          ref={wordmarkRef}
          className="landing-kinetic-wordmark"
          role="img"
          aria-label="Ayush Pharma"
        >
          {Array.from("Ayush Pharma").map((letter, index) => (
            <span
              className="landing-kinetic-mask"
              key={index}
              aria-hidden="true"
            >
              <span className="landing-kinetic-letter">
                {letter === " " ? "\u00A0" : letter}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingPage;
