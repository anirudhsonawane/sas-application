import "./companyOverview.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING
   COMPANY OVERVIEW — WHY US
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

const VALUES = ["Experience", "Consistency", "Quality", "Dedication"];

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
        {/* LEFT — COMPANY IDENTITY */}

        <aside className="company-overview-sidebar">
          <div>
            <h2 id="company-overview-title" className="company-overview-title">
              Why
              <br />
              us<span>.</span>
            </h2>

            <ul className="company-overview-values">
              {VALUES.map((value, index) => (
                <li key={value}>
                  <span aria-hidden="true">{["+", "○", "✦", "□"][index]}</span>

                  {value}
                </li>
              ))}
            </ul>
          </div>

          {/* BOTTOM LEFT — SPECIALISATIONS */}

          <div className="company-overview-services">
            <span className="company-overview-micro">OUR SPECIALISATIONS</span>

            <p>Airflow Visualisation</p>

            <p>Aseptic Process Simulation</p>
          </div>
        </aside>

        {/* RIGHT — INTRODUCTION + STATS */}

        <div className="company-overview-main">
          <p className="company-overview-intro">
            We bring experience and technical precision to pharmaceutical
            engineering, with a commitment to quality, consistency and
            continuous improvement<span>.</span>
          </p>

          {/* STATISTICS CARDS */}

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
