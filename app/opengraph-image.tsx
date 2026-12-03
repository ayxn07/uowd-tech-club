import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

// The site's shared link preview; pages without their own use it.
export const alt = "UOWD Tech Club: workshops, hackathons and a student tech community at the University of Wollongong in Dubai";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogImage({
    kicker: ">_ University of Wollongong in Dubai",
    title: "UOWD Tech Club",
    footer: "Workshops / Hackathons / Community",
  });
}
