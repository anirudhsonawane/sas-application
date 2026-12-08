import "./companyOverview.css";

/* =========================================
   COMPANY REVIEW 01
   CERTIFICATION GALLERY

   Update certificate details only after
   verifying the original certificate.
========================================= */

const CERTIFICATION: {
  image: string | null;
  standard: string;
  validity: string;
  description: string;
} = {
  image: null,

  standard: "To be confirmed",

  validity: "To be confirmed",

  description:
    "A commitment to structured processes, technical precision and continuous improvement.",
};

/* =========================================
   COMPANY OVERVIEW COMPONENT
========================================= */

export default function CompanyOverview() {
  return (
    <section
      className="about-editorial-unit company-review"
      aria-labelledby="company-review-title"
    >
      {/* =================================
          GALLERY CANVAS
      ================================= */}

      <div className="company-review-canvas" aria-hidden="true" />

      {/* =================================
          MAIN CONTENT

          The about-content class allows
          the existing founder aperture
          to animate this outgoing page.
      ================================= */}

      <div className="about-content company-review-content">
        {/* CHAPTER LABEL */}

        <header className="company-review-header">
          <span className="company-review-dot" aria-hidden="true" />
          COMPANY REVIEW / 01
        </header>

        {/* =================================
            LEFT — CERTIFICATION COPY
        ================================= */}

        <div className="company-review-copy">
          <div className="company-review-eyebrow">OUR QUALITY STANDARDS</div>

          <h2 id="company-review-title" className="company-review-title">
            <span className="company-review-title-mask">
              <span className="company-review-title-line">Certified</span>
            </span>

            <span className="company-review-title-mask">
              <span className="company-review-title-line">
                Excellence
                <span className="company-review-punctuation">.</span>
              </span>
            </span>
          </h2>

          <p className="company-review-description">
            {CERTIFICATION.description}
          </p>
        </div>

        {/* =================================
            CERTIFICATION DETAILS
        ================================= */}

        <dl className="company-review-details">
          <div className="company-review-detail">
            <dt>STANDARD</dt>
            <dd>{CERTIFICATION.standard}</dd>
          </div>

          <div className="company-review-detail">
            <dt>VALIDITY</dt>
            <dd>{CERTIFICATION.validity}</dd>
          </div>
        </dl>

        {/* =================================
            RIGHT — CERTIFICATE GALLERY
        ================================= */}

        <figure className="company-review-gallery">
          <div className="company-review-gallery-light" aria-hidden="true" />

          <div className="company-review-document">
            <div className="company-review-frame">
              <div className="company-review-paper">
                {CERTIFICATION.image ? (
                  <img
                    src={CERTIFICATION.image}
                    alt="ISO certification document of AYUSH Pharma and Engineering"
                    className="company-review-certificate"
                    loading="eager"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <div className="company-review-placeholder">
                    <div className="company-review-placeholder-top">
                      DOCUMENT DISPLAY
                    </div>

                    <div className="company-review-placeholder-center">
                      <span>ISO</span>

                      <strong>Certification</strong>

                      <p>
                        AYUSH PHARMA
                        <br />
                        &amp; ENGINEERING
                      </p>
                    </div>

                    <div
                      className="company-review-placeholder-lines"
                      aria-hidden="true"
                    >
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className="company-review-placeholder-notice">
                      PLACEHOLDER — NOT A CERTIFICATE
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <figcaption className="company-review-gallery-caption">
            CERTIFICATION GALLERY
          </figcaption>
        </figure>

        {/* =================================
            FOOTER
        ================================= */}

        <footer className="company-review-footer">
          <span>QUALITY. PRECISION. TRUST.</span>

          <span>AYUSH / 01</span>
        </footer>
      </div>
    </section>
  );
}
