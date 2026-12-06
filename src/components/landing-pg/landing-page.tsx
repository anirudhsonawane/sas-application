import { useRef } from "react";

import { LandingMenu } from "./landing-menu";
import { useLandingHover } from "./landing-hover";

import "./landing-pg.css";

/* =========================================
   NAVIGATION
========================================= */

const navigation = [
  { label: "about", href: "#about" },
  { label: "services", href: "#services" },
  { label: "our experts", href: "#experts" },
  { label: "contact us", href: "#contact" },
];

/* =========================================
   LANDING PAGE
========================================= */

export function LandingPage() {
  /* Landing page reference */

  const pageRef = useRef<HTMLElement>(null);

  /* Initialise all GSAP hover effects */

  useLandingHover(pageRef);

  return (
    <section
      ref={pageRef}
      className="landing-page"
      id="home"
      aria-label="Ayush Pharma and Engineering"
    >
      {/* =====================================
          BACKGROUND
      ===================================== */}

      <div className="landing-background" aria-hidden="true" />

      {/* =====================================
          NAVIGATION BAR
      ===================================== */}

      <header className="landing-navbar">
        {/* AP Logo */}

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

          {/* Company Name — Hover Reveal */}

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

        {/* =====================================
            DESKTOP NAVIGATION
        ===================================== */}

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

        {/* =====================================
            ANIMATED HAMBURGER MENU
        ===================================== */}

        <LandingMenu navigation={navigation} />
      </header>

      {/* =====================================
          MAIN HERO CONTENT
      ===================================== */}

      <div className="landing-content">
        <div className="landing-hero">
          {/* Year Label */}

          <div className="landing-copyright">
            <span>@</span>
            <span>2026</span>
          </div>

          {/* Main Headline */}

          <h1
            className="landing-headline"
            aria-label="Expertise in Airflow Visualisation and Smoke Study"
          >
            {/* =================================
                FIRST HEADLINE ROW
            ================================= */}

            <span className="landing-headline-row landing-headline-row-first">
              <span className="landing-expertise">Expertise</span>

              <span className="landing-headline-in">in</span>
            </span>

            {/* =================================
                SECOND HEADLINE ROW
            ================================= */}

            <span className="landing-headline-row landing-headline-row-second">
              <span className="landing-service-switch" aria-hidden="true">
                {/* Original Headline */}

                <span className="landing-service-text landing-service-original">
                  <span className="landing-airflow">AirFlow</span>

                  <span className="landing-visualisation">Visualisation</span>
                </span>

                {/* Alternate Headline */}

                <span className="landing-service-text landing-service-alternate">
                  <span className="landing-smoke-study">Smoke Study</span>
                </span>
              </span>
            </span>
          </h1>
        </div>

        {/* =====================================
            VERTICAL COMPANY SIGNATURE
        ===================================== */}

        <aside
          className="landing-company-signature"
          aria-label="Company affiliation"
        >
          <span className="landing-signature-text">
            A sister concern of ANIRUDH DIGITAL STUDIO
          </span>
        </aside>

        {/* =====================================
            BOTTOM RIGHT DESCRIPTION
        ===================================== */}

        <div className="landing-bottom">
          <p className="landing-description">
            <span className="landing-description-mask">
              <span className="landing-description-line">
                Built on years of experience,
              </span>
            </span>

            <span className="landing-description-mask">
              <span className="landing-description-line">
                driven by excellence and
              </span>
            </span>

            <span className="landing-description-mask">
              <span className="landing-description-line">
                committed to precision.
              </span>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default LandingPage;
