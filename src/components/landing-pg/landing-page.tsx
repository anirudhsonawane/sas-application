import { useEffect, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <section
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

        {/* Desktop Navigation */}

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

        {/* Hamburger Menu */}

        <button
          type="button"
          className={`landing-menu-button ${menuOpen ? "is-active" : ""}`}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="landing-menu-panel"
          onClick={() => setMenuOpen((previous) => !previous)}
        >
          <span />
          <span />
        </button>
      </header>

      {/* =====================================
          EXPANDED MENU
      ===================================== */}

      <nav
        id="landing-menu-panel"
        className={`landing-menu-panel ${menuOpen ? "is-open" : ""}`}
        aria-label="Expanded navigation"
        hidden={!menuOpen}
      >
        {navigation.map((item, index) => (
          <a
            key={item.label}
            href={item.href}
            className="landing-menu-link"
            onClick={() => setMenuOpen(false)}
          >
            <span className="landing-menu-index">
              {String(index + 1).padStart(2, "0")}
            </span>

            <span className="landing-menu-label">{item.label}</span>

            <span className="landing-menu-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        ))}
      </nav>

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
            aria-label="Expertise in Airflow Visualisation"
          >
            {/* First Line */}

            <span className="landing-headline-row landing-headline-row-first">
              <span className="landing-expertise">Expertise</span>

              <span className="landing-headline-in">in</span>
            </span>

            {/* Second Line */}

            <span className="landing-headline-row landing-headline-row-second">
              <span className="landing-airflow">AirFlow</span>

              <span className="landing-visualisation">Visualisation</span>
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
