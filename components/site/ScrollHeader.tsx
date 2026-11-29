"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { NAVIGATION_REPLAY_EVENT, STARTUP_INTRO_FINISHED_EVENT } from "./motionEvents";
import "./HeaderOutline.css";
import "./ScrollHeader.css";

// Any scroll down hides the navbar straight away; scrolling up needs a small
// nudge before it returns, so trackpad jitter doesn't flicker it.
const HIDE_TRAVEL = 1;
const SHOW_TRAVEL = 12;

export function ScrollHeader({ children }: { children: ReactNode }) {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    function scrollPosition() {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return { y: Math.max(0, Math.min(window.scrollY, max)), max };
    }

    let previous = scrollPosition();
    let pathname = window.location.pathname;
    let travel = 0;
    let frame = 0;

    function reveal() {
      header!.removeAttribute("data-scroll-hidden");
      previous = scrollPosition();
      pathname = window.location.pathname;
      travel = 0;
    }

    function update() {
      frame = 0;
      const position = scrollPosition();
      const { y } = position;
      const delta = y - previous.y;
      const layoutChanged = Math.abs(position.max - previous.max) > 1;
      previous = position;

      // Clicking a navbar link must not pin it open for the entire next page.
      // Only keyboard-visible focus keeps navigation on screen while scrolling.
      // Only the very top of the page keeps the navbar out.
      if (y <= 0 || header!.querySelector(":focus-visible") || window.location.pathname !== pathname) {
        reveal();
        return;
      }
      // A page can limit the navbar to one section (e.g. the Teams hero) by
      // marking it data-header-region: past its bottom the navbar stays away,
      // even when scrolling up.
      const region = document.querySelector<HTMLElement>("[data-header-region]");
      if (region && region.getBoundingClientRect().bottom <= header!.offsetHeight) {
        header!.toggleAttribute("data-scroll-hidden", true);
        travel = 0;
        return;
      }
      // Pin spacers, font loading and viewport changes alter the document's
      // scroll range. Rebase rather than interpreting these as user intent.
      if (layoutChanged) {
        travel = 0;
        return;
      }
      if (!delta) return;

      // Accumulate small movements, resetting on a direction change to avoid jitter.
      travel = delta > 0 ? Math.max(0, travel) + delta : Math.min(0, travel) + delta;
      if (travel >= HIDE_TRAVEL || travel <= -SHOW_TRAVEL) {
        header!.toggleAttribute("data-scroll-hidden", travel > 0);
        travel = 0;
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    // Rebase and show, then re-check next frame so a page that limits the
    // navbar to a region keeps it hidden when we're already past that region.
    function revealAndRecheck() {
      reveal();
      schedule();
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", revealAndRecheck);
    window.addEventListener(NAVIGATION_REPLAY_EVENT, reveal);
    window.addEventListener(STARTUP_INTRO_FINISHED_EVENT, revealAndRecheck);
    header.addEventListener("focusin", reveal);
    // Covers loading or restoring the page already scrolled past such a region.
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", revealAndRecheck);
      window.removeEventListener(NAVIGATION_REPLAY_EVENT, reveal);
      window.removeEventListener(STARTUP_INTRO_FINISHED_EVENT, revealAndRecheck);
      header.removeEventListener("focusin", reveal);
      header.removeAttribute("data-scroll-hidden");
    };
  }, []);

  return (
    <header ref={headerRef} className="site-header -mb-5 flex h-20 items-center justify-between bg-white px-8">
      {children}
    </header>
  );
}
