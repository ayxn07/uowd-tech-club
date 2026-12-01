import Image, { type ImageProps } from "next/image";

// Photos with a dark-theme copy beside them, named `<name>-dark.<ext>`: the
// same photo with its blue cast graded to night greys and neon highlights.
// Skin tones are left untouched, so faces look the same in both themes.
const DARK_COPIES = new Set([
  "/images/hero/utc-hero-community.png",
  "/images/hero/utc-hero-hackathon.png",
  "/images/hero/utc-hero-pitch.png",
  "/images/hero/utc-hero-workshop-v2.png",
  "/images/about/utc-about-lab.png",
  "/images/about/archive/utc-archive-ai-portrait.webp",
  "/images/about/archive/utc-archive-community-portrait.webp",
  "/images/about/archive/utc-archive-cybersecurity-portrait.webp",
  "/images/about/archive/utc-archive-design-portrait.webp",
  "/images/about/archive/utc-archive-engineering-portrait.webp",
  "/images/about/archive/utc-archive-industry-portrait.webp",
  "/images/about/archive/utc-archive-programming-portrait.webp",
]);

export function darkCopy(src: string) {
  return DARK_COPIES.has(src) ? src.replace(/(\.\w+)$/, "-dark$1") : undefined;
}

// A next/image that swaps to the photo's dark copy in the dark theme. Both
// render and CSS shows one (.theme-light-only / .theme-dark-only in
// globals.css). The dark copy always loads lazily: a hidden lazy image is
// never fetched, so the light theme never downloads it.
export function ThemedImage({ src, alt, className, ...props }: ImageProps) {
  const dark = typeof src === "string" ? darkCopy(src) : undefined;
  if (!dark) return <Image src={src} alt={alt} className={className} {...props} />;

  const lazy = { ...props, loading: "lazy" as const };
  delete lazy.priority;
  delete lazy.fetchPriority;
  return (
    <>
      <Image src={src} alt={alt} className={[className, "theme-light-only"].filter(Boolean).join(" ")} {...props} />
      <Image src={dark} alt={alt} className={[className, "theme-dark-only"].filter(Boolean).join(" ")} {...lazy} />
    </>
  );
}
