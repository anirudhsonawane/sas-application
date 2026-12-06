import { useLayoutEffect } from "react";
import type { RefObject } from "react";
import gsap from "gsap";

/* =========================================
   AYUSH PHARMA & ENGINEERING
   GLOBAL GSAP HOVER CONTROLLER
========================================= */

/* =========================================
   GLOBAL ANIMATION CONTROLS
========================================= */

const HOVER_CONFIG = {
  /* Global easing */

  ease: "power2.inOut",

  /* Global playback speed */

  hoverInSpeed: 1,
  hoverOutSpeed: 1,

  /* Brand animation */

  brand: {
    duration: 0.55,
    dividerDuration: 0.35,
    nameDuration: 0.45,
    subtitleDuration: 0.45,
    nameDelay: 0.04,
    subtitleDelay: 0.08,
  },

  /* Navbar animation */

  navigation: {
    duration: 0.5,
    stagger: 0.022,
    underlineDuration: 0.5,
  },

  /* Hamburger animation */

  hamburger: {
    duration: 0.35,
    scale: 0.65,
  },

  /* Main headline animation */

  headline: {
    duration: 0.65,
    distance: 125,
    ease: "power2.inOut",
  },

  /* Expanded menu links */

  menu: {
    duration: 0.4,
    textDistance: 8,
    arrowX: 4,
    arrowY: -4,
  },
};

/* =========================================
   LANDING HOVER HOOK
========================================= */

export function useLandingHover(pageRef: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    const media = gsap.matchMedia();

    /* =====================================
       ENABLE GSAP FOR DESKTOP INTERACTION

       Touch devices and reduced-motion
       users retain the existing CSS rules.
    ===================================== */

    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        page.classList.add("landing-gsap-hover");

        const cleanups: Array<() => void> = [];

        /* =================================
           SHARED HOVER HANDLER

           Timelines reverse from their
           current position.

           No animation restarts or jumps.
        ================================= */

        const bindHover = (
          element: HTMLElement,
          timeline: gsap.core.Timeline,
          isEnabled: () => boolean = () => true,
        ) => {
          let pointerInside = element.matches(":hover");

          let keyboardFocused = element.matches(":focus-visible");

          /* =================================
             UPDATE ANIMATION STATE
          ================================= */

          const update = () => {
            const active = isEnabled() && (pointerInside || keyboardFocused);

            if (active) {
              timeline.timeScale(HOVER_CONFIG.hoverInSpeed).play();
            } else {
              timeline.timeScale(HOVER_CONFIG.hoverOutSpeed).reverse();
            }
          };

          /* =================================
             POINTER ENTER
          ================================= */

          const handleEnter = (event: PointerEvent) => {
            if (event.pointerType === "touch") {
              return;
            }

            pointerInside = true;

            update();
          };

          /* =================================
             POINTER LEAVE
          ================================= */

          const handleLeave = () => {
            pointerInside = false;

            update();
          };

          /* =================================
             KEYBOARD FOCUS
          ================================= */

          const handleFocus = () => {
            keyboardFocused = element.matches(":focus-visible");

            update();
          };

          /* =================================
             KEYBOARD BLUR
          ================================= */

          const handleBlur = () => {
            keyboardFocused = false;

            update();
          };

          /* =================================
             REGISTER EVENT LISTENERS
          ================================= */

          element.addEventListener("pointerenter", handleEnter);

          element.addEventListener("pointerleave", handleLeave);

          element.addEventListener("focusin", handleFocus);

          element.addEventListener("focusout", handleBlur);

          /* =================================
             REMOVE EVENT LISTENERS
          ================================= */

          cleanups.push(() => {
            element.removeEventListener("pointerenter", handleEnter);

            element.removeEventListener("pointerleave", handleLeave);

            element.removeEventListener("focusin", handleFocus);

            element.removeEventListener("focusout", handleBlur);
          });

          update();

          return update;
        };

        /* =================================
           01 — AP LOGO HOVER
        ================================= */

        const navbar = page.querySelector<HTMLElement>(".landing-navbar");

        const brand = page.querySelector<HTMLElement>(".landing-brand");

        const brandDivider = page.querySelector<HTMLElement>(
          ".landing-brand-divider",
        );

        const brandName = page.querySelector<HTMLElement>(
          ".landing-brand-name",
        );

        const brandSubtitle = page.querySelector<HTMLElement>(
          ".landing-brand-subtitle",
        );

        if (navbar && brand && brandDivider && brandName && brandSubtitle) {
          /* =================================
             INITIAL BRAND POSITIONS
          ================================= */

          gsap.set(navbar, {
            "--gsap-brand-progress": 0,
          });

          gsap.set(brandDivider, {
            scaleY: 0,

            opacity: 0,

            transformOrigin: "center center",
          });

          gsap.set(brandName, {
            x: 0,

            xPercent: -105,

            opacity: 0,
          });

          gsap.set(brandSubtitle, {
            x: 0,

            xPercent: -105,

            opacity: 0,
          });

          /* =================================
             BRAND HOVER TIMELINE
          ================================= */

          const brandTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.ease,
            },
          });

          brandTimeline

            /* Expand navbar grid */

            .to(
              navbar,
              {
                "--gsap-brand-progress": 1,

                duration: HOVER_CONFIG.brand.duration,
              },
              0,
            )

            /* Divider reveal */

            .to(
              brandDivider,
              {
                scaleY: 1,

                opacity: 1,

                duration: HOVER_CONFIG.brand.dividerDuration,
              },
              0,
            )

            /* Ayush reveal */

            .to(
              brandName,
              {
                xPercent: 0,

                opacity: 1,

                duration: HOVER_CONFIG.brand.nameDuration,
              },
              HOVER_CONFIG.brand.nameDelay,
            )

            /* Pharma & Engineering reveal */

            .to(
              brandSubtitle,
              {
                xPercent: 0,

                opacity: 1,

                duration: HOVER_CONFIG.brand.subtitleDuration,
              },
              HOVER_CONFIG.brand.subtitleDelay,
            );

          /* Register logo hover */

          bindHover(brand, brandTimeline);
        }

        /* =================================
           02 — NAVIGATION LETTER ROLL
        ================================= */

        const navigationLinks =
          page.querySelectorAll<HTMLElement>(".landing-nav-link");

        navigationLinks.forEach((link) => {
          const letters =
            link.querySelectorAll<HTMLElement>(".nav-roll-letter");

          if (!letters.length) return;

          /* =================================
             INITIAL LETTER POSITIONS
          ================================= */

          gsap.set(letters, {
            y: 0,

            yPercent: 0,
          });

          gsap.set(link, {
            "--gsap-underline-progress": 0,
          });

          /* =================================
             NAVIGATION HOVER TIMELINE
          ================================= */

          const navigationTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.ease,
            },
          });

          navigationTimeline

            /* Staggered letter roll */

            .to(
              letters,
              {
                yPercent: -100,

                duration: HOVER_CONFIG.navigation.duration,

                stagger: {
                  each: HOVER_CONFIG.navigation.stagger,

                  from: "start",
                },
              },
              0,
            )

            /* Underline reveal */

            .to(
              link,
              {
                "--gsap-underline-progress": 1,

                duration: HOVER_CONFIG.navigation.underlineDuration,
              },
              0,
            );

          /* Register navigation hover */

          bindHover(link, navigationTimeline);
        });

        /* =================================
           03 — HAMBURGER HOVER

           GSAP controls the bottom line.

           Existing cross rotation remains
           controlled by landingMenu.css.
        ================================= */

        const menu = page.querySelector<HTMLElement>(".ape-menu");

        const menuTrigger =
          page.querySelector<HTMLElement>(".ape-menu-trigger");

        const bottomBar = page.querySelector<HTMLElement>(
          ".ape-menu-bar:last-child",
        );

        if (menu && menuTrigger && bottomBar) {
          /* =================================
             INITIAL BOTTOM LINE SCALE
          ================================= */

          gsap.set(bottomBar, {
            "--gsap-menu-scale": 1,
          });

          /* =================================
             HAMBURGER HOVER TIMELINE
          ================================= */

          const hamburgerTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.ease,
            },
          });

          hamburgerTimeline.to(bottomBar, {
            "--gsap-menu-scale": HOVER_CONFIG.hamburger.scale,

            duration: HOVER_CONFIG.hamburger.duration,
          });

          /* =================================
             REGISTER HAMBURGER HOVER

             Hover remains disabled while
             the expanded menu is open.
          ================================= */

          const updateHamburger = bindHover(
            menuTrigger,

            hamburgerTimeline,

            () => !menu.classList.contains("is-open"),
          );

          /* =================================
             OBSERVE MENU OPEN / CLOSE STATE

             Restore the full bottom line
             whenever the menu opens.
          ================================= */

          const menuObserver = new MutationObserver(() => {
            updateHamburger();
          });

          menuObserver.observe(menu, {
            attributes: true,

            attributeFilter: ["class"],
          });

          cleanups.push(() => {
            menuObserver.disconnect();
          });
        }

        /* =================================
           04 — AIRFLOW / SMOKE STUDY
        ================================= */

        const serviceSwitch = page.querySelector<HTMLElement>(
          ".landing-service-switch",
        );

        const originalText = page.querySelector<HTMLElement>(
          ".landing-service-original",
        );

        const alternateText = page.querySelector<HTMLElement>(
          ".landing-service-alternate",
        );

        if (serviceSwitch && originalText && alternateText) {
          /* =================================
             INITIAL HEADLINE POSITIONS
          ================================= */

          gsap.set(originalText, {
            y: 0,

            yPercent: 0,
          });

          gsap.set(alternateText, {
            y: 0,

            yPercent: HOVER_CONFIG.headline.distance,
          });

          /* =================================
             HEADLINE HOVER TIMELINE
          ================================= */

          const headlineTimeline = gsap.timeline({
            paused: true,

            defaults: {
              ease: HOVER_CONFIG.headline.ease,

              duration: HOVER_CONFIG.headline.duration,
            },
          });

          headlineTimeline

            /* AirFlow Visualisation exits */

            .to(
              originalText,
              {
                yPercent: -HOVER_CONFIG.headline.distance,
              },
              0,
            )

            /* Smoke Study enters */

            .to(
              alternateText,
              {
                yPercent: 0,
              },
              0,
            );

          /* Register headline hover */

          bindHover(serviceSwitch, headlineTimeline);
        }

        /* =================================
           05 — EXPANDED MENU LINK HOVER
        ================================= */

        const menuLinks = page.querySelectorAll<HTMLElement>(".ape-menu-link");

        menuLinks.forEach((link) => {
          const label = link.querySelector<HTMLElement>(".ape-menu-label");

          const arrow = link.querySelector<HTMLElement>(".ape-menu-arrow");

          if (!label || !arrow) return;

          /* =================================
             INITIAL MENU LINK POSITIONS
          ================================= */

          gsap.set(label, {
            x: 0,
          });

          gsap.set(arrow, {
            x: 0,

            y: 0,

            opacity: 0.7,
          });

          /* =================================
             MENU LINK HOVER TIMELINE
          ================================= */

          const menuTimeline = gsap.timeline({
            paused: true,

            defaults: {
              duration: HOVER_CONFIG.menu.duration,

              ease: HOVER_CONFIG.ease,
            },
          });

          menuTimeline

            /* Move menu label */

            .to(
              label,
              {
                x: HOVER_CONFIG.menu.textDistance,
              },
              0,
            )

            /* Move diagonal arrow */

            .to(
              arrow,
              {
                x: HOVER_CONFIG.menu.arrowX,

                y: HOVER_CONFIG.menu.arrowY,

                opacity: 1,
              },
              0,
            );

          /* Register menu link hover */

          bindHover(link, menuTimeline);
        });

        /* =================================
           CLEANUP

           Prevent duplicate event listeners
           during refresh and React HMR.
        ================================= */

        return () => {
          cleanups.forEach((cleanup) => {
            cleanup();
          });

          page.classList.remove("landing-gsap-hover");
        };
      },
    );

    /* =====================================
       REACT COMPONENT CLEANUP
    ===================================== */

    return () => {
      media.revert();
    };
  }, [pageRef]);
}
