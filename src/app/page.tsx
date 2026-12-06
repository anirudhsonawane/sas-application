import LandingPage from "../components/landing-pg/landing-page";

import AboutUs from "../components/aboutUS/about-us";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   MAIN WEBSITE
========================================= */

export default function Home() {
  return (
    <div className="ayush-cascade-track">
      {/* =================================
          ABOUT US NAVIGATION ANCHOR

          Maintains compatibility with
          existing #about navigation.
      ================================= */}

      <span id="about" className="ayush-about-anchor" aria-hidden="true" />

      {/* =================================
          SHARED STICKY VIEWPORT

          GSAP controls the curved reveal
          and section snapping.
      ================================= */}

      <div className="ayush-cascade-viewport">
        {/* HOMEPAGE */}

        <LandingPage />

        {/* ABOUT US */}

        <AboutUs />
      </div>
    </div>
  );
}
