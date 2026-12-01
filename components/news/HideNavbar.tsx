"use client";

import { useEffect } from "react";

// Hides the site navbar while a story is on screen. The flag is set from an
// effect, not matched with CSS :has(), because Next keeps a page you leave in
// the DOM (hidden) for back navigation; its effects are cleaned up when it is
// hidden, so the navbar comes back on the News page.
export function HideNavbar() {
  useEffect(() => {
    document.body.dataset.hideNavbar = "";
    return () => {
      delete document.body.dataset.hideNavbar;
    };
  }, []);

  return null;
}
