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
  {
    label: "about",
    href: "#about",
  },
  {
    label: "services",
    href: "#services",
  },
  {
    label: "our experts",
    href: "#experts",
  },
  {
    label: "contact us",
    href: "#contact",
  },
];

/* =========================================
   KINETIC WORDMARK CONFIGURATION
========================================= */

const WORDMARK = "ayush pharma";

const WORDMARK_FONT = '400 32px "Surgena"';

const WORDMARK_MAX_HEIGHT_RATIO = 0.28;

/* =========================================
   AYUSH PHARMA & ENGINEERING
   EDITORIAL LANDING PAGE
========================================= */

export function LandingPage() {
  const pageRef = useRef<HTMLElement>(null);

  const wordmarkRef = useRef<HTMLDivElement>(null);

  /* =======================================
     EXISTING NAVBAR ANIMATIONS
  ======================================= */

  useLandingHover(pageRef);

  useLandingScroll(pageRef);

  /* =======================================
     RESPONSIVE SURGENA WORDMARK FITTING

     Calculate the actual rendered width
     using Surgena's character dimensions.

     Recalculate after font loading
     and whenever the viewport changes.
  ======================================= */

  useLayoutEffect(() => {
    const page = pageRef.current;

    const wordmark = wordmarkRef.current;

    if (!page || !wordmark) {
      return;
    }

    let disposed = false;

    /* =====================================
       FIT WORDMARK TO AVAILABLE WIDTH
    ===================================== */

    const fitWordmark = () => {
      if (disposed) {
        return;
      }

      const styles = window.getComputedStyle(wordmark);

      /* Current horizontal inset */

      const inset = parseFloat(styles.left) || 0;

      /* Current typography size */

      const fontSize = parseFloat(styles.fontSize);

      /* Actual rendered wordmark width */

      const wordmarkWidth = wordmark.offsetWidth;

      /* Available homepage width */

      const availableWidth = page.clientWidth - inset * 2;

      /* Safety checks */

      if (
        wordmarkWidth <= 0 ||
        availableWidth <= 0 ||
        !Number.isFinite(fontSize) ||
        fontSize <= 0
      ) {
        return;
      }

      /* ===================================
         CALCULATE RESPONSIVE FONT SIZE

         Preserve the original proportions.

         No scaleX distortion.
         No stretched characters.
      =================================== */

      const fittedSize = (fontSize * availableWidth) / wordmarkWidth;

      /* Prevent excessive typography
         on short landscape screens. */

      const maximumSize = page.clientHeight * WORDMARK_MAX_HEIGHT_RATIO;

      const finalSize = Math.min(fittedSize, maximumSize);

      /* Avoid unnecessary layout updates. */

      if (Math.abs(finalSize - fontSize) > 0.5) {
        wordmark.style.fontSize = `${finalSize}px`;
      }
    };

    /* =====================================
       INITIAL TYPOGRAPHY FIT
    ===================================== */

    fitWordmark();

    /* =====================================
       WAIT FOR SURGENA

       Recalculate the font size once
       the actual custom font is available.
    ===================================== */

    if ("fonts" in document) {
      document.fonts
        .load(WORDMARK_FONT)
        .then(() => {
          fitWordmark();
        })
        .catch(() => {
          /* Keep the fallback layout
             if the font cannot load. */
        });
    }

    /* =====================================
       RESPONSIVE VIEWPORT OBSERVER

       Observe the wordmark as well as
       the page to detect font-size changes.
    ===================================== */

    const observer = new ResizeObserver(() => {
      fitWordmark();
    });

    observer.observe(page);

    observer.observe(wordmark);

    /* =====================================
       CLEANUP
    ===================================== */

    return () => {
      disposed = true;

      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={pageRef}
      className="landing-page"
      id="home"
      aria-label="Ayush Pharma and Engineering"
    >
      {/* ===================================
          OCEAN BLUE & TEAL BACKGROUND

          Shared background configuration
          remains inside index.html.
      =================================== */}

      <div className="landing-background" aria-hidden="true" />

      {/* ===================================
          ORIGINAL NAVBAR

          No changes to the AP logo,
          hover effects or navigation.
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

          {/* COMPANY NAME HOVER REVEAL */}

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

        {/* =================================
            DESKTOP NAVIGATION
        ================================= */}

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

        {/* ORIGINAL HAMBURGER MENU */}

        <LandingMenu navigation={navigation} />
      </header>

      {/* ===================================
          EDITORIAL HERO CONTENT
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

        {/* =================================
            SCROLL INDICATOR
        ================================= */}

        <a className="landing-editorial-scroll" href="#about">
          (Scroll for more)
        </a>

        {/* =================================
            PERSISTENT KINETIC WORDMARK

            Font: Surgena

            The same typography is used
            throughout the intro and
            final homepage.

            GSAP animates this element
            into its final position.
        ================================= */}

        <div
          ref={wordmarkRef}
          className="landing-kinetic-wordmark"
          role="img"
          aria-label={WORDMARK}
        >
          {Array.from(WORDMARK).map((letter, index) => (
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
