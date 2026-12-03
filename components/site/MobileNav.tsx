"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { MenuDial } from "./MenuDial";
import { isActive, LINKS } from "./NavLinks";
import "./MobileNav.css";

// Matches the breakpoint in MobileNav.css that swaps the inline links for
// this menu.
const DESKTOP_QUERY = "(min-width: 901px)";

const subscribe = () => () => {};

export function CurrentMobileNav() {
  const pathname = usePathname();
  const active = LINKS.find((link) => isActive(pathname, link.href));
  return <MobileNav activeHref={active?.href ?? null} />;
}

// Small screens: a menu button in the navbar that opens a full-screen sheet
// under it, holding the menu dial (MenuDial). The sheet is portalled to
// <body>, since the navbar's clip-path and transform would otherwise clip it.
export function MobileNav({ activeHref }: { activeHref: string | null }) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(0);
  const close = useCallback(() => setOpen(false), []);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sheetId = useId();

  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    // Lets the floating audio button and scrollbar step aside (MobileNav.css).
    root.dataset.menuOpen = "";

    // Keep keyboard focus in the navbar and sheet while the menu covers the page.
    const behind = [...document.querySelectorAll<HTMLElement>(".site-shell > :not(.site-header)")];
    const wasInert = behind.map((element) => element.inert);
    for (const element of behind) element.inert = true;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      buttonRef.current?.focus();
    };
    const desktop = window.matchMedia(DESKTOP_QUERY);

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", close);
    return () => {
      root.style.overflow = previousOverflow;
      delete root.dataset.menuOpen;
      behind.forEach((element, index) => {
        element.inert = wasInert[index];
      });
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", close);
    };
  }, [open, close]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="mobile-nav-toggle"
        aria-expanded={open}
        aria-controls={sheetId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={(event) => {
          if (!open) setOpenedAt(event.timeStamp || Date.now());
          setOpen(!open);
        }}
      >
        <span className="mobile-nav-toggle__bar" aria-hidden />
        <span className="mobile-nav-toggle__bar" aria-hidden />
        <span className="mobile-nav-toggle__bar" aria-hidden />
      </button>
      {hydrated &&
        createPortal(
          <div
            id={sheetId}
            className="mobile-nav-sheet"
            data-open={open ? "" : undefined}
            inert={!open}
          >
            <MenuDial
              activeIndex={Math.max(0, LINKS.findIndex((link) => link.href === activeHref))}
              openedAt={openedAt}
              onNavigate={close}
            />
          </div>,
          document.body,
        )}
    </>
  );
}
