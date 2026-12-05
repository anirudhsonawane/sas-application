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
      {/* Background */}

      <div className="landing-background" aria-hidden="true" />

      {/* Navigation */}

      <header className="landing-navbar">
        {/* Interactive AP Logo */}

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

          {/* Company name hover reveal */}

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
            <a key={item.label} href={item.href} className="landing-nav-link">
              <span>{item.label}</span>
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

      {/* Expanded Navigation */}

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

      {/* Hero Content */}

      <div className="landing-content">
        <div className="landing-hero">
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
      </div>
    </section>
  );
}

export default LandingPage;
