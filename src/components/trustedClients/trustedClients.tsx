import { useEffect, useRef, useState } from "react";

import { initializeTrustedClientsDock } from "./trustedClients-motion";

import "./trustedClientsStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   TRUSTED CLIENTS
========================================= */

type Client = {
  id: string;
  name: string;
  logo: string;
  symbol: string;
  color: string;
};

/* =========================================
   CLIENT LOGO CONFIGURATION

   Replace these illustrative placeholders
   with your authorised client names and
   actual transparent logo assets.

   Example:

   logo: "/assets/images/clients/company.webp"
========================================= */

const CLIENTS: Client[] = [
  {
    id: "01",
    name: "Client 01",
    logo: "",
    symbol: "✚",
    color: "#d77e4a",
  },
  {
    id: "02",
    name: "Client 02",
    logo: "",
    symbol: "⬡",
    color: "#5758cd",
  },
  {
    id: "03",
    name: "Client 03",
    logo: "",
    symbol: "◒",
    color: "#72a33c",
  },
  {
    id: "04",
    name: "Client 04",
    logo: "",
    symbol: "▰",
    color: "#3679c5",
  },
  {
    id: "05",
    name: "Client 05",
    logo: "",
    symbol: "◈",
    color: "#101b45",
  },
  {
    id: "06",
    name: "Client 06",
    logo: "",
    symbol: "●",
    color: "#e87582",
  },
  {
    id: "07",
    name: "Client 07",
    logo: "",
    symbol: "▲",
    color: "#207970",
  },
  {
    id: "08",
    name: "Client 08",
    logo: "",
    symbol: "▥",
    color: "#8560db",
  },
  {
    id: "09",
    name: "Client 09",
    logo: "",
    symbol: "◉",
    color: "#64a16b",
  },
];

/* =========================================
   SECTION CONTENT
========================================= */

const CONTENT = {
  eyebrow: "Trusted by Leaders",

  heading: "Clients We've Partnered With",

  description:
    "We value the professional relationships we build across the pharmaceutical industry. Every collaboration reflects our commitment to precision, consistency and quality.",
};

/* =========================================
   CLIENT LOGO COMPONENT

   Handles missing or invalid image assets
   without displaying broken image icons.
========================================= */

function ClientLogo({ client }: { client: Client }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (client.logo && !imageFailed) {
    return (
      <img
        className="trusted-client-logo"
        src={client.logo}
        alt=""
        loading="eager"
        decoding="async"
        draggable={false}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span
      className="trusted-client-symbol"
      style={{ color: client.color }}
      aria-hidden="true"
    >
      {client.symbol}
    </span>
  );
}

/* =========================================
   MAIN TRUSTED CLIENTS COMPONENT
========================================= */

export default function TrustedClients() {
  const sectionRef = useRef<HTMLElement>(null);

  const centerIndex = Math.floor((CLIENTS.length - 1) / 2);

  /* =====================================
     INITIALIZE GSAP DOCK

     Independent from the master scroll
     tween, but only active while this
     section is visible and available.
  ===================================== */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const dock = initializeTrustedClientsDock(section);

    return () => {
      dock.destroy();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="trusted-clients"
      className="about-editorial-unit trusted-clients-stage"
      aria-labelledby="trusted-clients-heading"
    >
      {/* =================================
          MAIN COMPACT EDITORIAL CARD
      ================================= */}

      <div className="trusted-clients-card">
        {/* =================================
            SECTION HEADING
        ================================= */}

        <header className="trusted-clients-header">
          <p className="trusted-clients-eyebrow">{CONTENT.eyebrow}</p>

          <h2 id="trusted-clients-heading" className="trusted-clients-heading">
            {CONTENT.heading}

            <span className="trusted-clients-punctuation">.</span>
          </h2>
        </header>

        {/* =================================
            INTERACTIVE CLIENT LOGO DOCK

            Stable hit areas prevent hover
            flickering as logos magnify.
        ================================= */}

        <div
          className="trusted-clients-dock"
          role="group"
          aria-label="Client logo showcase"
          style={{
            gridTemplateColumns: `repeat(${CLIENTS.length}, minmax(0, 1fr))`,
          }}
        >
          {CLIENTS.map((client, index) => (
            <button
              key={client.id}
              className="trusted-client-slot"
              type="button"
              aria-label={client.name}
              aria-pressed={index === centerIndex}
              data-client-index={index}
              data-active={index === centerIndex ? "true" : "false"}
            >
              <span className="trusted-client-tile">
                <ClientLogo client={client} />
              </span>
            </button>
          ))}
        </div>

        {/* =================================
            STATIONARY EDITORIAL DESCRIPTION
        ================================= */}

        <p className="trusted-clients-description">{CONTENT.description}</p>
      </div>
    </section>
  );
}
