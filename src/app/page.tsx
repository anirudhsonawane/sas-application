import LandingPage from "../components/landing-pg/landing-page";

import AboutUs from "../components/aboutUS/about-us";

export default function Home() {
  return (
    <div className="ayush-cascade-track">
      <span id="about" className="ayush-about-anchor" aria-hidden="true" />

      <div className="ayush-cascade-viewport">
        <LandingPage />

        <AboutUs />
      </div>
    </div>
  );
}
