import { useRef } from "react";

import { LandingMenu } from "./landing-menu";
import { useLandingHover } from "./landing-hover";
import { useLandingScroll } from "./landing-scroll";

import "./landing-pg.css";
import "./landing-scroll.css";

/* =========================================
   NAVIGATION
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
   COMPANY DETAILS
========================================= */

const COMPANY = {
  year: "2026",
  experience: "12",
};

/* =========================================
   AYUSH PHARMA & ENGINEERING
   LANDING PAGE
========================================= */

export function LandingPage() {
  const pageRef = useRef<HTMLElement>(null);

  /* =====================================
     EXISTING GSAP ANIMATIONS
  ===================================== */

  useLandingHover(pageRef);
  useLandingScroll(pageRef);

  return (
    <section
      ref={pageRef}
      className="landing-page"
      id="home"
      aria-label="Ayush Pharma and Engineering"
    >
      {/* =====================================
          ORIGINAL BACKGROUND
      ===================================== */}

      <div className="landing-background" aria-hidden="true" />

      {/* =====================================
          NAVIGATION BAR
      ===================================== */}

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

        {/* ===================================
            DESKTOP NAVIGATION

            Existing GSAP letter-roll
            animation remains unchanged.
        =================================== */}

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

        {/* EXISTING ANIMATED MENU */}

        <LandingMenu navigation={navigation} />
      </header>

      {/* =====================================
          MAIN HERO CONTENT
      ===================================== */}

      <div className="landing-content">
        <div className="landing-hero">
          {/* YEAR LABEL */}

          <div className="landing-copyright">
            <span>@</span>
            <span>{COMPANY.year}</span>
          </div>

          {/* =================================
              MAIN HEADLINE
          ================================= */}

          <h1
            className="landing-headline"
            aria-label="Expertise in Airflow Visualisation and Smoke Study"
          >
            {/* FIRST HEADLINE ROW */}

            <span className="landing-headline-row landing-headline-row-first">
              <span className="landing-expertise">Expertise</span>

              {/* PINK ACCENT */}

              <span className="landing-headline-in">in</span>
            </span>

            {/* =================================
                SECOND HEADLINE ROW

                Existing AirFlow Visualisation
                to Smoke Study hover animation.
            ================================= */}

            <span className="landing-headline-row landing-headline-row-second">
              <span className="landing-service-switch" aria-hidden="true">
                {/* ORIGINAL SERVICE */}

                <span className="landing-service-text landing-service-original">
                  <span className="landing-airflow">AirFlow</span>

                  <span className="landing-visualisation">Visualisation</span>
                </span>

                {/* ALTERNATE SERVICE */}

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

            Redesigned according to Figma.

            Built on 12+ years of experience,
            driven by excellence and
            committed to precision.
        ===================================== */}

        <div className="landing-bottom">
          <p className="landing-description">
            {/* EXPERIENCE LINE */}

            <span className="landing-description-mask landing-description-mask--experience">
              <span className="landing-description-line landing-description-experience">
                <span className="landing-experience-prefix">Built on</span>

                <span className="landing-experience-value">
                  <span className="landing-experience-number">
                    {COMPANY.experience}
                  </span>

                  <span className="landing-experience-plus">+</span>
                </span>

                <span className="landing-experience-suffix">
                  years of experience,
                </span>
              </span>
            </span>

            {/* SECOND LINE — FIRST PART */}

            <span className="landing-description-mask landing-description-mask--supporting">
              <span className="landing-description-line">
                driven by excellence and
              </span>
            </span>

            {/* SECOND LINE — SECOND PART */}

            <span className="landing-description-mask landing-description-mask--supporting">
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
