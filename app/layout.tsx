import type { Metadata } from "next";
import { Archivo, Chakra_Petch, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/site/Header";
import { StartupIntro } from "@/components/site/StartupIntro";
import { DirectionalCursor } from "@/components/site/DirectionalCursor";
import { AdaptiveScrollbar } from "@/components/site/AdaptiveScrollbar";
import { AudioToggle } from "@/components/site/AudioToggle";
import { ThemeScript } from "@/components/site/ThemeScript";
import "./globals.css";
import "@/components/site/DirectionalCursor.css";

// Square, chamfered letterforms closest to the UTC mark.
const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  subsets: ["latin"],
  weight: ["700"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
  // Italic for the gallery lightbox's command line.
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "UOWD Tech Club",
  description: "UOWD Tech Club",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script sets data-theme before React hydrates, hence
    // suppressHydrationWarning on <html>.
    <html
      lang="en"
      className={`${chakraPetch.variable} ${archivo.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full">
        <DirectionalCursor />
        <AdaptiveScrollbar />
        <StartupIntro />
        <noscript>
          <style>{`
            .startup-intro { display: none !important; }
            body { overflow: auto !important; }
            .site-brand { visibility: visible !important; }
          `}</style>
        </noscript>
        <div className="site-shell" id="site-content">
          <Header />
          {children}
          <AudioToggle />
        </div>
      </body>
    </html>
  );
}
