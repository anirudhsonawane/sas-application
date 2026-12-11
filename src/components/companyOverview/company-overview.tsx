import "./companyOverview.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   COMPANY OVERVIEW — WHY US
   PREMIUM TECHNICAL TYPOGRAPHY
========================================= */

type CompanyStat = {
  value: number | null;
  suffix: string;
  label: string;
  description: string;
};

/* =========================================
   COMPANY STATISTICS

   Replace null with the actual verified
   client and project totals.
========================================= */

const STATS: CompanyStat[] = [
  {
    value: 12,
    suffix: "+",
    label: "Years of expertise",
    description: "Technical experience in pharmaceutical engineering.",
  },
  {
    value: null,
    suffix: "+",
    label: "Clients served",
    description: "Client partnerships across the pharmaceutical industry.",
  },
  {
    value: null,
    suffix: "+",
    label: "Projects completed",
    description: "Engineering and validation assignments.",
  },
];

/* =========================================
   TECHNICAL STANDARDS

   Standards and guidelines referenced
   in pharmaceutical engineering.
========================================= */

const STANDARDS = [
  {
    id: "iso",
    title: "ISO.",
    reference: "14644-3:2019",
  },
  {
    id: "gmp",
    title: "GMP.",
    reference: "EU GMP Annex 1",
  },
];

/* =========================================
   COMPANY OVERVIEW COMPONENT
========================================= */

export default function CompanyOverview() {
  return (
    <section
      className="about-editorial-unit company-overview"
      aria-labelledby="company-overview-title"
    >
      <div className="about-content company-overview-content">
        {/* =================================
            LEFT — COMPANY IDENTITY
        ================================= */}

        <aside className="company-overview-sidebar">
          {/* WHY US HEADING */}

          <h2 id="company-overview-title" className="company-overview-title">
            Why <br />
            us<span>.</span>
          </h2>

          {/* =================================
              GLOBAL STANDARDS
          ================================= */}

          <div
            className="company-overview-standards"
            role="group"
            aria-label="Technical standards and guidelines"
          >
            {/* STANDARDS EYEBROW */}

            <div className="company-standards-eyebrow">
              <span className="company-standards-dot" aria-hidden="true" />

              <span>GLOBAL STANDARDS</span>
            </div>

            {/* PREMIUM TECHNICAL TYPOGRAPHY */}

            <div className="company-standards-list">
              {STANDARDS.map((standard, index) => (
                <StandardItem
                  key={standard.id}
                  title={standard.title}
                  reference={standard.reference}
                  showDivider={index < STANDARDS.length - 1}
                />
              ))}
            </div>
          </div>

          {/* BOTTOM EDITORIAL SIGNATURE */}

          <div className="company-standards-footer">
            PRECISION WITHOUT COMPROMISE.
          </div>
        </aside>

        {/* =================================
            RIGHT — INTRODUCTION + STATS
        ================================= */}

        <div className="company-overview-main">
          {/* INTRODUCTORY STATEMENT */}

          <p className="company-overview-intro">
            We bring experience and technical precision to pharmaceutical
            engineering, with a commitment to quality, consistency and
            continuous improvement<span>.</span>
          </p>

          {/* =================================
              STATISTICS CARDS
          ================================= */}

          <div className="company-overview-grid">
            {STATS.map(({ value, suffix, label, description }) => (
              <article key={label} className="company-overview-card">
                {/* OVERSIZED BACKGROUND NUMBER */}

                <div className="company-overview-watermark" aria-hidden="true">
                  {value === null ? "—" : `${value}${suffix}`}
                </div>

                {/* MAIN ANIMATED NUMBER */}

                <div
                  className="company-overview-number"
                  aria-label={
                    value === null
                      ? "Total to be confirmed"
                      : `${value}${suffix}`
                  }
                >
                  {value === null ? (
                    "—"
                  ) : (
                    <>
                      <span data-stat-count={value}>{value}</span>

                      <span className="company-overview-plus">{suffix}</span>
                    </>
                  )}
                </div>

                {/* CARD DESCRIPTION */}

                <div className="company-overview-card-copy">
                  <h3>{label}</h3>

                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================
   REUSABLE STANDARD ITEM
========================================= */

type StandardItemProps = {
  title: string;
  reference: string;
  showDivider: boolean;
};

function StandardItem({ title, reference, showDivider }: StandardItemProps) {
  return (
    <>
      <div className="company-standard">
        {/* GRADIENT TYPOGRAPHY */}

        <span className="company-standard-word">{title}</span>

        {/* STANDARD REFERENCE */}

        <span className="company-standard-reference">{reference}</span>
      </div>

      {/* EDITORIAL DIVIDER */}

      {showDivider && (
        <div className="company-standards-divider" aria-hidden="true" />
      )}
    </>
  );
}
