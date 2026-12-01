import type { Metadata } from "next";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { Gallery } from "@/components/gallery/Gallery";
import "@/components/gallery/Gallery.css";

export const metadata: Metadata = {
  title: "Gallery | UOWD Tech Club",
  description: "Photos from UOWD Tech Club workshops, hackathons and events.",
};

export default function GalleryPage() {
  return (
    <main className="utc-gallery-page">
      <InteractiveGrid />
      <div className="utc-gallery-container">
        <Gallery />
      </div>
    </main>
  );
}
