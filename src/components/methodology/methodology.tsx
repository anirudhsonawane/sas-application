import TrustedClients from "../trustedClients/trustedClients";

import "./methodologyStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   OUR METHODOLOGY
   EDITORIAL PAPER STACK
========================================= */

const STEPS = [
  {
    number: "01",
    title: "Understanding",
    description:
      "We understand your technical requirements, process and operating environment.",
  },
  {
    number: "02",
    title: "Assessment",
    description:
      "We review site conditions, critical areas and applicable technical requirements.",
  },
  {
    number: "03",
    title: "Planning",
    description:
      "We establish the execution methodology, resources and project deliverables.",
  },
  {
    number: "04",
    title: "Execution",
    description:
      "We perform on-site activities with a structured approach and attention to detail.",
  },
  {
    number: "05",
    title: "Review",
    description:
      "We evaluate observations, record findings and identify areas requiring attention.",
  },
  {
    number: "06",
    title: "Documentation",
    description:
      "We prepare technical reports and provide the agreed project deliverables.",
  },
];

/* =========================================
   METHODOLOGY COMPONENT
========================================= */

export default function Methodology() {
  return (
    <>
      <section
        id="methodology"
        className="about-editorial-unit methodology-stage"
        aria-labelledby="methodology-heading"
      >
        <div className="methodology-content">
          {/* =================================
              LEFT — EDITORIAL SIDEBAR
          ================================= */}

          <aside className="methodology-sidebar">
            {/* SECTION HEADING */}

            <header className="methodology-header">
              <div className="methodology-eyebrow">
                PRECISION IN PRACTICE / 07
              </div>

              <div className="methodology-heading-mask">
                <h2 id="methodology-heading" className="methodology-heading">
                  <span>Our</span>

                  <span>
                    Methodology
                    <span className="methodology-punctuation">.</span>
                  </span>
                </h2>
              </div>
            </header>

            {/* EDITORIAL SIGNATURE */}

            <div className="methodology-signature">
              <p>Six stages.</p>

              <p>One commitment to precision.</p>
            </div>

            {/* PROCESS INDEX */}

            <ol className="methodology-index" aria-label="Methodology stages">
              {STEPS.map((step, index) => (
                <li
                  key={step.number}
                  className="methodology-index-item"
                  data-methodology-index={index}
                  aria-current={index === 0 ? "step" : undefined}
                >
                  <span className="methodology-index-dot" aria-hidden="true" />

                  <span className="methodology-index-title">{step.title}</span>
                </li>
              ))}
            </ol>

            {/* SCROLL PROGRESS */}

            <div className="methodology-progress">
              <div className="methodology-progress-track" aria-hidden="true">
                <span className="methodology-progress-fill" />
              </div>

              <div className="methodology-progress-meta">
                <span className="methodology-scroll-hint">
                  SCROLL TO EXPLORE
                </span>

                <span className="methodology-counter">
                  <span data-methodology-counter>01</span>

                  <span className="methodology-counter-divider">/</span>

                  <span>06</span>
                </span>
              </div>
            </div>
          </aside>

          {/* =================================
              RIGHT — EDITORIAL PAPER STACK
          ================================= */}

          <div className="methodology-workflow">
            <ol className="methodology-steps">
              {STEPS.map((step, index) => (
                <li
                  key={step.number}
                  className={[
                    "methodology-step",
                    index % 2 === 0
                      ? "methodology-paper-light"
                      : "methodology-paper-gradient",
                  ].join(" ")}
                  data-paper-index={index}
                >
                  {/* OVERSIZED WATERMARK */}

                  <span
                    className="methodology-paper-watermark"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>

                  {/* PAPER HEADER */}

                  <div className="methodology-paper-header">
                    <span>TECHNICAL PROCESS / {step.number}</span>

                    <span className="methodology-paper-mark" aria-hidden="true">
                      ✳
                    </span>
                  </div>

                  {/* MAIN NUMBER */}

                  <div className="methodology-number-mask" aria-hidden="true">
                    <span className="methodology-number">
                      {step.number}

                      <span className="methodology-number-dot">.</span>
                    </span>
                  </div>

                  {/* EDITORIAL DIVIDER */}

                  <div
                    className="methodology-paper-divider"
                    aria-hidden="true"
                  />

                  {/* STEP CONTENT */}

                  <div className="methodology-step-copy">
                    <h3 className="methodology-step-title">{step.title}</h3>

                    <p className="methodology-step-description">
                      {step.description}
                    </p>
                  </div>

                  {/* PAPER FOOTER */}

                  <div className="methodology-paper-footer">
                    <span>PRECISION / PROCESS</span>

                    <span>AYUSH</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ===================================
          TRUSTED CLIENTS

          Existing component and animation.
      =================================== */}

      <TrustedClients />
    </>
  );
}
