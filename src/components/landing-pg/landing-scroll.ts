import { useLayoutEffect } from "react";
import type { RefObject } from "react";

import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING

   GSAP CENTRE-COLLAPSE NAVBAR
========================================= */

/* =========================================
   ANIMATION CONTROLS
========================================= */

const SCROLL_NAV_CONFIG = {
  /* Scroll distance before collapse */

  threshold: 65,

  /* Main navbar collapse */

  duration: 0.75,
  ease: "power4.inOut",

  /* Navigation links */

  linksDuration: 0.22,
  linksDistance: -18,
  linksEase: "power3.out",

  /* Playback speed */

  collapseSpeed: 1,
  expandSpeed: 1,
};

/* =========================================
   NAVBAR SCROLL HOOK
========================================= */

export function useLandingScroll(pageRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    /* =====================================
       REQUIRED DOM ELEMENTS
    ===================================== */

    const navbar = page.querySelector<HTMLElement>(".landing-navbar");

    const navigation = page.querySelector<HTMLElement>(".landing-navigation");

    const menuTrigger =
      page.querySelector<HTMLButtonElement>(".ape-menu-trigger");

    if (!navbar || !navigation) return;

    const html = document.documentElement;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const originalInert = navigation.inert;

    /* =====================================
       GSAP CONTEXT

       Automatically restores styles
       and removes animations on unmount.
    ===================================== */

    const context = gsap.context(() => {
      let collapsed = false;

      let wasLoading = html.classList.contains("is-loading");

      /* ===================================
         INITIAL NAVBAR STATE
      =================================== */

      page.classList.add("landing-scroll-nav-ready");

      gsap.set(navbar, {
        "--dock-progress": 0,
      });

      gsap.set(navigation, {
        y: 0,
        autoAlpha: 1,
      });

      /* ===================================
         TRANSITION COMPLETION
      =================================== */

      const finishTransition = () => {
        navbar.classList.remove("landing-nav-docking");

        navbar.classList.toggle("landing-nav-is-collapsed", collapsed);

        navigation.inert = collapsed || originalInert;
      };

      /* ===================================
         MASTER NAVBAR TIMELINE

         Only the scroll progress variable
         and the desktop navigation wrapper
         are animated here.

         The existing hover controller
         remains completely independent.
      =================================== */

      const timeline = gsap.timeline({
        paused: true,

        onComplete: finishTransition,

        onReverseComplete: finishTransition,
      });

      timeline

        /* =================================
           01 — RETRACT NAVIGATION LINKS
        ================================= */

        .to(
          navigation,
          {
            y: SCROLL_NAV_CONFIG.linksDistance,

            autoAlpha: 0,

            duration: SCROLL_NAV_CONFIG.linksDuration,

            ease: SCROLL_NAV_CONFIG.linksEase,
          },
          0,
        )

        /* =================================
           02 — COLLAPSE TOWARDS CENTRE

           The CSS variable controls:

           - Navbar padding
           - Logo position
           - Logo width
           - Hamburger position
           - Background width
           - Border radius
           - Top spacing
           - Dropdown alignment
        ================================= */

        .to(
          navbar,
          {
            "--dock-progress": 1,

            duration: SCROLL_NAV_CONFIG.duration,

            ease: SCROLL_NAV_CONFIG.ease,
          },
          0,
        );

      /* ===================================
         MOVE KEYBOARD FOCUS

         Hidden desktop links must not
         retain keyboard focus.
      =================================== */

      const transferNavigationFocus = () => {
        const activeElement = document.activeElement;

        if (activeElement && navigation.contains(activeElement)) {
          menuTrigger?.focus({
            preventScroll: true,
          });
        }
      };

      /* ===================================
         UPDATE NAVBAR STATE
      =================================== */

      const setCollapsed = (nextCollapsed: boolean, immediate = false) => {
        /* Avoid restarting the same animation */

        if (nextCollapsed === collapsed && !immediate) {
          return;
        }

        collapsed = nextCollapsed;

        /* Disable hidden navigation links */

        if (collapsed) {
          transferNavigationFocus();
          navigation.inert = true;
        }

        navbar.classList.toggle("landing-nav-is-collapsed", collapsed);

        /* =================================
           INSTANT STATE

           Used for reduced motion,
           restored scroll positions,
           and preloader synchronization.
        ================================= */

        if (immediate || reducedMotion.matches) {
          timeline.pause().progress(collapsed ? 1 : 0);

          finishTransition();

          return;
        }

        /* =================================
           ANIMATED STATE
        ================================= */

        navbar.classList.add("landing-nav-docking");

        if (collapsed) {
          timeline.timeScale(SCROLL_NAV_CONFIG.collapseSpeed).play();
        } else {
          timeline.timeScale(SCROLL_NAV_CONFIG.expandSpeed).reverse();
        }
      };

      /* ===================================
         SCROLL POSITION SYNCHRONIZATION
      =================================== */

      const syncScroll = (immediate = false) => {
        /* Do not animate during preloader */

        if (html.classList.contains("is-loading")) {
          return;
        }

        const scrollPosition = Math.max(0, window.scrollY);

        setCollapsed(
          scrollPosition > SCROLL_NAV_CONFIG.threshold,

          immediate,
        );
      };

      /* ===================================
         SCROLL LISTENER

         Only changes state when the
         threshold is crossed.
      =================================== */

      const handleScroll = () => {
        syncScroll();
      };

      /* ===================================
         INTRO COMPLETION
      =================================== */

      const handleIntroComplete = () => {
        if (!html.classList.contains("is-loading")) {
          syncScroll(true);
        }
      };

      /* ===================================
         PRELOADER REPLAY SUPPORT

         Restores the original full-width
         navbar whenever the intro replays.
      =================================== */

      const introObserver = new MutationObserver(() => {
        const isLoading = html.classList.contains("is-loading");

        if (isLoading === wasLoading) {
          return;
        }

        wasLoading = isLoading;

        if (isLoading) {
          setCollapsed(false, true);

          return;
        }

        syncScroll(true);
      });

      introObserver.observe(html, {
        attributes: true,

        attributeFilter: ["class"],
      });

      /* ===================================
         REDUCED MOTION PREFERENCE
      =================================== */

      const handleMotionPreference = () => {
        if (html.classList.contains("is-loading")) {
          setCollapsed(false, true);

          return;
        }

        syncScroll(true);
      };

      /* ===================================
         REGISTER EVENT LISTENERS
      =================================== */

      window.addEventListener("scroll", handleScroll, {
        passive: true,
      });

      window.addEventListener("intro:complete", handleIntroComplete);

      reducedMotion.addEventListener("change", handleMotionPreference);

      /* ===================================
         INITIAL SCROLL POSITION
      =================================== */

      if (wasLoading) {
        setCollapsed(false, true);
      } else {
        syncScroll(true);
      }

      /* ===================================
         CLEANUP

         Prevent duplicated scroll handlers
         during React HMR and remounts.
      =================================== */

      return () => {
        window.removeEventListener("scroll", handleScroll);

        window.removeEventListener("intro:complete", handleIntroComplete);

        reducedMotion.removeEventListener("change", handleMotionPreference);

        introObserver.disconnect();

        navigation.inert = originalInert;

        navbar.classList.remove(
          "landing-nav-docking",
          "landing-nav-is-collapsed",
        );

        page.classList.remove("landing-scroll-nav-ready");
      };
    }, page);

    /* =====================================
       REACT CLEANUP
    ===================================== */

    return () => {
      context.revert();
    };
  }, [pageRef]);
}
