import { useEffect, useState } from "react";
import "./landing-pg.css";

const navigation = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

const services = [
  "Airflow Testing",
  "Airflow Visualisation",
  "Aseptic Process Simulation",
  "Media Fill",
];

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
        <a
          href="#home"
          className="landing-brand"
          aria-label="Ayush Pharma and Engineering home"
        >
          <img src="/assets/brand/ap-white.png" alt="" className="landing-brand-logo" />

          <span className="landing-brand-divider" />

          <span className="landing-brand-text">
            <span className="landing-brand-name">AYUSH</span>

            <span className="landing-brand-subtitle">
              PHARMA &amp; ENGINEERING
            </span>
          </span>
        </a>

        <nav className="landing-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a key={item.label} href={item.href} className="landing-nav-link">
              {item.label}
            </a>
          ))}
        </nav>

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

      {/* Expandable menu */}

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
            onClick={() => setMenuOpen(false)}
            className="landing-menu-link"
          >
            <span className="landing-menu-index">0{index + 1}</span>

            {item.label}

            <span className="landing-menu-arrow">↗</span>
          </a>
        ))}
      </nav>

      {/* Hero content */}

      <div className="landing-content">
        <div className="landing-hero">
          {/* Copyright */}

          <div className="landing-copyright">
            <span>©</span>
            <span>2026</span>
          </div>

          {/* Main headline */}

          <h1 className="landing-headline">
            <span className="landing-headline-row landing-headline-row-first">
              <span className="landing-expertise">Expertise</span>

              <span className="landing-headline-in">in</span>
            </span>

            <span className="landing-headline-row landing-headline-row-second">
              <span className="landing-airflow">Airflow</span>

              <span className="landing-visualisation">Visualisation</span>
            </span>
          </h1>

          {/* Services on the right */}

          <aside className="landing-service-list" id="services" aria-label="Our expertise">
            <span className="landing-service-line" />

            {services.map((service) => (
              <span className="landing-service-item" key={service}>
                {service}
              </span>
            ))}
          </aside>
        </div>

        {/* Bottom content */}

        <div className="landing-bottom">
          <p className="landing-description">
            Specialised pharmaceutical validation services supporting
            contamination control, process reliability and regulatory
            compliance.
          </p>

          <div className="landing-actions">
            <a
              href="#services"
              className="landing-button landing-button-primary"
            >
              <span>Our Services</span>

              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 12H20M13 5L20 12L13 19"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>

            <a
              href="#contact"
              className="landing-button landing-button-secondary"
            >
              Get in Touch
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingPage;
