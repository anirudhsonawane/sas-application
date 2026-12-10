import { useState } from "react";

import TrustedClients from "../trustedClients/trustedClients";

import "./methodologyStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   OUR METHODOLOGY
========================================= */

const METHODOLOGY = {
  eyebrow: "PRECISION IN PRACTICE / 07",

  title: "Our Methodology",

  image: "/assets/images/methodology.webp",

  imageAlt: "Pharmaceutical cleanroom environment",

  imageCaption: "PRECISION / PROCESS",

  signature: ["FROM REQUIREMENT", "TO DELIVERY."],
};

/* =========================================
   SIX-STAGE EXECUTION METHODOLOGY
========================================= */

const STEPS = [
  {
    number: "1",

    title: "Understanding",

    description:
      "We understand your technical requirements, process and operating environment.",
  },
  {
    number: "2",

    title: "Assessment",

    description:
      "We review site conditions, critical areas and applicable technical requirements.",
  },
  {
    number: "3",

    title: "Planning",

    description:
      "We establish the execution methodology, resources and project deliverables.",
  },
  {
    number: "4",

    title: "Execution",

    description:
      "We perform on-site activities with a structured approach and attention to detail.",
  },
  {
    number: "5",

    title: "Review",

    description:
      "We evaluate observations, record findings and identify areas requiring attention.",
  },
  {
    number: "6",

    title: "Documentation",

    description:
      "We prepare technical reports and provide the agreed project deliverables.",
  },
];

/* =========================================
   METHODOLOGY COMPONENT
========================================= */

export default function Methodology() {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <>
      <section
        id="methodology"
        className="about-editorial-unit methodology-stage"
        aria-labelledby="methodology-heading"
      >
        <div className="methodology-content">
          {/* ===============================
              EDITORIAL HEADING
          =============================== */}

          <header className="methodology-header">
            <div className="methodology-eyebrow">{METHODOLOGY.eyebrow}</div>

            <div className="methodology-heading-mask">
              <h2 id="methodology-heading" className="methodology-heading">
                {METHODOLOGY.title}

                <span className="methodology-punctuation">.</span>
              </h2>
            </div>
          </header>

          {/* ===============================
              ASYMMETRIC EDITORIAL LAYOUT
          =============================== */}

          <div className="methodology-layout">
            <div className="methodology-workflow">
              {/* SIX METHODOLOGY STAGES */}

              <ol className="methodology-steps">
                {STEPS.map((step) => (
                  <li key={step.number} className="methodology-step">
                    {/* OVERSIZED NUMBER */}

                    <div className="methodology-number-mask" aria-hidden="true">
                      <span className="methodology-number">
                        {step.number}

                        <span className="methodology-number-dot">.</span>
                      </span>
                    </div>

                    {/* STEP CONTENT */}

                    <div className="methodology-step-copy">
                      <h3 className="methodology-step-title">{step.title}</h3>

                      <p className="methodology-step-description">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* EDITORIAL SIGNATURE */}

              <div className="methodology-signature">
                {METHODOLOGY.signature.map((line) => (
                  <span key={line}>{line}</span>
                ))}

                <span
                  className="methodology-signature-line"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* ===============================
                VERTICAL CLEANROOM PHOTOGRAPH
            =============================== */}

            <figure className="methodology-visual">
              {!imageFailed ? (
                <img
                  src={METHODOLOGY.image}
                  alt={METHODOLOGY.imageAlt}
                  className="methodology-image"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  onError={() => {
                    setImageFailed(true);
                  }}
                />
              ) : (
                <div className="methodology-image-fallback" aria-hidden="true">
                  <span>AP</span>
                </div>
              )}

              <figcaption className="methodology-image-caption">
                {METHODOLOGY.imageCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ===================================
          NEW — TRUSTED CLIENTS

          Compact 45vh section.

          Integrated as a sibling rather
          than nested inside Methodology.
      =================================== */}

      <TrustedClients />
    </>
  );
}
