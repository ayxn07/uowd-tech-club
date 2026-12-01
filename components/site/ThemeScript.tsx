"use client";

export const THEME_STORAGE_KEY = "utc-theme";

// Runs in <head> before the first paint, so a saved dark theme never
// flashes light first.
const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;

// The script runs once, from the server HTML. On the client React only sees
// it as text/plain, so it neither warns about a <script> in a component nor
// runs it again; suppressHydrationWarning covers the type mismatch.
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
    />
  );
}
