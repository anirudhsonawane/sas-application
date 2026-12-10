import { useEffect, useRef, useState } from "react";

import { initializeTrustedClientsDock } from "./trustedClients-motion";

import "./trustedClientsStyle.css";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   TRUSTED CLIENTS
   CONTINUOUS LOGO CAROUSEL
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
   CAROUSEL COPIES

   Three copies create enough space
   for seamless wrapping in both
   directions.

   Only the original sequence is
   announced by screen readers.
========================================= */

const CAROUSEL_COPIES = 3;

/* =========================================
   CLIENT LOGO

   Two visual layers:

   01. Original brand colour
   02. White logo for centre focus

   Both layers crossfade smoothly
   according to carousel position.
========================================= */

function ClientLogo({ client }: { client: Client }) {
  const [imageFailed, setImageFailed] = useState(false);

  const showImage = Boolean(client.logo) && !imageFailed;

  return (
    <span className="trusted-client-logo-stack">
      {showImage ? (
        <>
          <img
            className="
              trusted-client-logo
              trusted-client-logo-original
            "
            src={client.logo}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
            onError={() => {
              setImageFailed(true);
            }}
          />

          <img
            className="
              trusted-client-logo
              trusted-client-logo-white
            "
            src={client.logo}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
            onError={() => {
              setImageFailed(true);
            }}
          />
        </>
      ) : (
        <>
          <span
            className="
              trusted-client-symbol
              trusted-client-logo-original
            "
            style={{
              color: client.color,
            }}
          >
            {client.symbol}
          </span>

          <span
            className="
              trusted-client-symbol
              trusted-client-logo-white
            "
          >
            {client.symbol}
          </span>
        </>
      )}
    </span>
  );
}

/* =========================================
   MAIN TRUSTED CLIENTS COMPONENT
========================================= */

export default function TrustedClients() {
  const sectionRef = useRef<HTMLElement>(null);

  const controllerRef = useRef<ReturnType<
    typeof initializeTrustedClientsDock
  > | null>(null);

  const [paused, setPaused] = useState(false);

  /* =====================================
     INITIALIZE CONTINUOUS CAROUSEL
  ===================================== */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const controller = initializeTrustedClientsDock(section);

    controllerRef.current = controller;

    return () => {
      controller.destroy();

      controllerRef.current = null;
    };
  }, []);

  /* =====================================
     PLAY / PAUSE SYNCHRONIZATION
  ===================================== */

  useEffect(() => {
    controllerRef.current?.setPaused(paused);
  }, [paused]);

  return (
    <section
      ref={sectionRef}
      id="trusted-clients"
      className="
        about-editorial-unit
        trusted-clients-stage
      "
      aria-labelledby="trusted-clients-heading"
    >
      {/* =================================
          BORDERLESS CONTENT CONTAINER

          No separate card background.
          No decorative side panels.
          No outer rounded border.
      ================================= */}

      <div className="trusted-clients-card">
        {/* SECTION HEADER */}

        <header className="trusted-clients-header">
          <p className="trusted-clients-eyebrow">{CONTENT.eyebrow}</p>

          <h2 id="trusted-clients-heading" className="trusted-clients-heading">
            {CONTENT.heading}

            <span className="trusted-clients-punctuation">.</span>
          </h2>
        </header>

        {/* =================================
            ACCESSIBLE CLIENT LIST
        ================================= */}

        <ul className="trusted-clients-sr-only">
          {CLIENTS.map((client) => (
            <li key={client.id}>{client.name}</li>
          ))}
        </ul>

        {/* =================================
            CONTINUOUS ROTATING LOGOS

            No hover events.
            No client buttons.
            No manual focus animation.

            Magnification depends only on
            distance from the fixed centre.
        ================================= */}

        <div
          className="trusted-clients-dock"
          aria-hidden="true"
          data-client-count={CLIENTS.length}
        >
          <div className="trusted-clients-track">
            {Array.from({ length: CAROUSEL_COPIES }, (_, copyIndex) =>
              CLIENTS.map((client, index) => (
                <div
                  key={`${copyIndex}-${client.id}`}
                  className="trusted-client-slot"
                  data-copy={copyIndex}
                  data-client-index={index}
                >
                  <span className="trusted-client-tile">
                    <ClientLogo client={client} />
                  </span>
                </div>
              )),
            )}
          </div>
        </div>

        {/* =================================
            STATIONARY DESCRIPTION
        ================================= */}

        <p className="trusted-clients-description">{CONTENT.description}</p>

        {/* =================================
            MINIMAL ACCESSIBLE PAUSE CONTROL
        ================================= */}

        <button
          className="trusted-clients-playback"
          type="button"
          aria-label="Pause automatic client logo rotation"
          aria-pressed={paused}
          onClick={() => {
            setPaused((previous) => !previous);
          }}
        >
          {paused ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3L13 8L5 13Z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M5 3V13M11 3V13"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          )}

          <span aria-hidden="true">
            {paused ? "Resume rotation" : "Pause rotation"}
          </span>
        </button>
      </div>
    </section>
  );
}
