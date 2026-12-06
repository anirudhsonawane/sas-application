import { useEffect, useRef, useState } from "react";
import "./landingMenu.css";

type NavigationItem = {
  label: string;
  href: string;
};

type LandingMenuProps = {
  navigation: NavigationItem[];
};

export function LandingMenu({ navigation }: LandingMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /* =========================================
     CLOSE MENU
  ========================================= */

  const closeMenu = (restoreFocus = false) => {
    setMenuOpen(false);

    if (restoreFocus) {
      buttonRef.current?.focus({
        preventScroll: true,
      });
    }
  };

  /* =========================================
     OUTSIDE CLICK & ESCAPE KEY
  ========================================= */

  useEffect(() => {
    if (!menuOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);

        buttonRef.current?.focus({
          preventScroll: true,
        });
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <div ref={menuRef} className={`ape-menu ${menuOpen ? "is-open" : ""}`}>
      {/* Hamburger Button */}

      <button
        ref={buttonRef}
        type="button"
        className="ape-menu-trigger"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="ape-menu-panel"
        onClick={() => setMenuOpen((previous) => !previous)}
      >
        <span className="ape-menu-bar" />
        <span className="ape-menu-bar" />
      </button>

      {/* Expanded Navigation Panel */}

      <nav
        id="ape-menu-panel"
        className="ape-menu-panel"
        aria-label="Expanded navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        {/* Menu Heading */}

        <div className="ape-menu-heading">
          <span>Navigation</span>
          <span>01 — 04</span>
        </div>

        {/* Menu Links */}

        <div className="ape-menu-links">
          {navigation.map((item, index) => (
            <a
              key={item.label}
              href={item.href}
              className="ape-menu-link"
              onClick={() => closeMenu(true)}
              style={{
                transitionDelay: menuOpen ? `${80 + index * 65}ms` : "0ms",
              }}
            >
              <span className="ape-menu-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="ape-menu-label">{item.label}</span>

              <span className="ape-menu-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>

        {/* Menu Footer */}

        <div className="ape-menu-footer">
          <span>Ayush Pharma &amp; Engineering</span>
          <span>2026</span>
        </div>
      </nav>
    </div>
  );
}

export default LandingMenu;
