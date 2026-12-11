import { useState } from "react";
import type { CSSProperties } from "react";

import "./servicesStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   SERVICES CATALOGUE
   OCEAN BLUE & TEAL EDITION
========================================= */

const SERVICES = [
  {
    id: "airflow-visualisation",
    number: "01",
    title: "Airflow Visualisation",
    lines: ["Airflow", "Visualisation"],
    hoverColor: "#071a3d",
  },
  {
    id: "aseptic-process-simulation",
    number: "02",
    title: "Aseptic Process Simulation",
    lines: ["Aseptic Process", "Simulation"],
    hoverColor: "#174ea6",
  },
  {
    id: "airflow-testing",
    number: "03",
    title: "Airflow Testing",
    lines: ["Airflow", "Testing"],
    hoverColor: "#087f8c",
  },
  {
    id: "cleanroom-validation",
    number: "04",
    title: "Cleanroom Validation",
    lines: ["Cleanroom", "Validation"],
    hoverColor: "#126480",
  },
  {
    id: "technical-consultancy",
    number: "05",
    title: "Technical Consultancy",
    lines: ["Technical", "Consultancy"],
    hoverColor: "#10537a",
  },
];

type Service = (typeof SERVICES)[number];

/* =========================================
   SHARED SERVICE LABELS

   Both text layers remain perfectly aligned
   during the liquid colour reveal.
========================================= */

function ServiceLabels({ service }: { service: Service }) {
  return (
    <>
      <span className="services-tile-top">
        <span className="services-tile-index">{service.number}</span>

        <span className="services-tile-arrow" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5 19L19 5M5 5H19V19"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>

      <span className="services-tile-name">
        {service.lines.map((line) => (
          <span key={line} className="services-tile-name-line">
            {line}
          </span>
        ))}
      </span>
    </>
  );
}

/* =========================================
   SERVICES COMPONENT
========================================= */

export default function Services() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <section
      id="services"
      className="about-editorial-unit services-stage"
      aria-labelledby="services-heading"
    >
      <div className="services-content">
        {/* =================================
            SECTION HEADING
        ================================= */}

        <header className="services-header">
          <h2 id="services-heading" className="services-heading">
            Our Services
            <span className="services-punctuation">.</span>
          </h2>
        </header>

        {/* =================================
            ARCHITECTURAL MOSAIC
        ================================= */}

        <div className="services-mosaic" data-count={SERVICES.length}>
          {SERVICES.map((service) => (
            <button
              key={service.id}
              type="button"
              className="services-tile"
              data-service-id={service.id}
              aria-label={service.title}
              aria-pressed={selected === service.id}
              style={
                {
                  "--service-hover-color": service.hoverColor,
                } as CSSProperties
              }
              onClick={() => {
                setSelected((previous) =>
                  previous === service.id ? null : service.id,
                );
              }}
            >
              {/* =============================
                  NORMAL WATERMARK
              ============================= */}

              <span className="services-tile-watermark" aria-hidden="true">
                {service.number}
              </span>

              {/* NORMAL OCEAN NAVY LABELS */}

              <ServiceLabels service={service} />

              {/* =============================
                  LIQUID COLOUR HOVER LAYER

                  Ocean Blue & Teal palette.

                  No images.
                  No text displacement.
                  No arrow rotation.
                  No image zoom.
              ============================= */}

              <span className="services-tile-fill" aria-hidden="true">
                <span className="services-tile-watermark">
                  {service.number}
                </span>

                <span className="services-tile-hover-content">
                  <ServiceLabels service={service} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
