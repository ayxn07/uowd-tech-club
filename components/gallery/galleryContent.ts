// The Gallery page's photos: loose shots, and event folders that open as a set.
// Events, dates and places come from the club's records (see
// components/about/clubHistory.ts). The photos are the site's own club photos,
// standing in until the media team's event shoots are added here.

export type GalleryFilter = "all" | "events" | "workshops" | "hackathons";

export type GalleryPhoto = {
  /** The name shown on the tile and in the lightbox, like a camera file. */
  file: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position, to keep the subject in frame when a tile crops. */
  position?: string;
  event: string;
  date: string;
  endDate?: string;
  place?: string;
  credit: string;
  tags: readonly Exclude<GalleryFilter, "all" | "events">[];
};

export type GalleryFolder = {
  kind: "folder";
  id: string;
  title: string;
  /** The folder's name in the path, like `odoo-series/`. */
  slug: string;
  date: string;
  endDate?: string;
  place?: string;
  credit: string;
  tags: readonly Exclude<GalleryFilter, "all" | "events">[];
  photos: readonly GalleryPhoto[];
};

export type GallerySingle = { kind: "photo"; id: string; photo: GalleryPhoto };

export type GalleryItem = GallerySingle | GalleryFolder;

export const GALLERY_FILTERS: readonly GalleryFilter[] = ["all", "events", "workshops", "hackathons"];

const MEDIA_TEAM = "Media team";

const SHOTS = {
  hackathon: {
    src: "/images/hero/utc-hero-hackathon.png",
    alt: "Students at a UOWD Tech Club hackathon gathered around laptops and a monitor of code",
    width: 1672,
    height: 941,
  },
  pitch: {
    src: "/images/hero/utc-hero-pitch.png",
    alt: "A student team pitches their hackathon project on stage with a laptop and a prototype",
    width: 1536,
    height: 1024,
  },
  workshop: {
    src: "/images/hero/utc-hero-workshop-v2.png",
    alt: "A student leads a coding workshop in front of a screen of code while members follow on laptops",
    width: 1672,
    height: 941,
  },
  lab: {
    src: "/images/about/utc-about-lab.png",
    alt: "Members building a small robot car beside a laptop in the lab",
    width: 1536,
    height: 1024,
  },
  community: {
    src: "/images/hero/utc-hero-community.png",
    alt: "Club members laughing around a table with laptops, coffee and an app wireframe sketch",
    width: 1536,
    height: 1024,
  },
  programming: {
    src: "/images/about/archive/utc-archive-programming-portrait.webp",
    alt: "A member writing code on a laptop while a teammate points at the screen",
    width: 768,
    height: 1152,
  },
  engineering: {
    src: "/images/about/archive/utc-archive-engineering-portrait.webp",
    alt: "Members wiring up an electronics project together",
    width: 768,
    height: 1152,
  },
  ai: {
    src: "/images/about/archive/utc-archive-ai-portrait.webp",
    alt: "Members working through an AI exercise on a laptop",
    width: 768,
    height: 1152,
  },
} as const;

const ODOO = {
  event: "The Odoo Series",
  date: "2026-06-01",
  endDate: "2026-06-08",
  place: "Online",
  credit: MEDIA_TEAM,
  tags: ["workshops"],
} as const;

const odooSeries: GalleryFolder = {
  kind: "folder",
  id: "odoo-series",
  title: "Odoo Workshop Series",
  slug: "odoo-series",
  date: ODOO.date,
  endDate: ODOO.endDate,
  place: ODOO.place,
  credit: ODOO.credit,
  tags: ODOO.tags,
  // The first four make up the folder's preview, in this order.
  photos: [
    { ...ODOO, ...SHOTS.hackathon, file: "IMG_0001.JPG", position: "center 42%" },
    { ...ODOO, ...SHOTS.workshop, file: "IMG_0004.JPG", position: "88% 40%" },
    { ...ODOO, ...SHOTS.pitch, file: "IMG_0006.JPG", position: "62% 40%" },
    { ...ODOO, ...SHOTS.lab, file: "IMG_0007.JPG", position: "center 45%" },
    { ...ODOO, ...SHOTS.community, file: "IMG_0011.JPG", position: "40% 40%" },
    { ...ODOO, ...SHOTS.programming, file: "IMG_0018.JPG" },
    { ...ODOO, ...SHOTS.engineering, file: "IMG_0019.JPG" },
    { ...ODOO, ...SHOTS.ai, file: "IMG_0023.JPG" },
  ],
};

const single = (id: string, photo: GalleryPhoto): GallerySingle => ({ kind: "photo", id, photo });

export const GALLERY_ITEMS = {
  "img-0412": single("img-0412", {
    ...SHOTS.hackathon,
    file: "IMG_0412.JPG",
    position: "center 42%",
    event: "Innovation Hackathon",
    date: "2025-11-18",
    credit: MEDIA_TEAM,
    tags: ["hackathons"],
  }),
  "img-0427": single("img-0427", {
    ...SHOTS.pitch,
    file: "IMG_0427.JPG",
    position: "70% 40%",
    event: "AI Innovators Hackathon",
    date: "2026-01-22",
    credit: MEDIA_TEAM,
    tags: ["hackathons"],
  }),
  "odoo-series": odooSeries,
  "img-0439": single("img-0439", {
    ...SHOTS.workshop,
    file: "IMG_0439.JPG",
    position: "8% 35%",
    event: "Git & GitHub Workshop",
    date: "2025-11-09",
    credit: MEDIA_TEAM,
    tags: ["workshops"],
  }),
  "img-0446": single("img-0446", {
    ...SHOTS.lab,
    file: "IMG_0446.JPG",
    position: "center 55%",
    event: "IoT Series · 2",
    date: "2025-10-15",
    credit: MEDIA_TEAM,
    tags: ["workshops"],
  }),
  "img-0453": single("img-0453", {
    ...SHOTS.community,
    file: "IMG_0453.JPG",
    position: "center 45%",
    event: "Vibe Coding",
    date: "2025-10-08",
    credit: MEDIA_TEAM,
    tags: ["workshops"],
  }),
} satisfies Record<string, GalleryItem>;

export type GalleryItemId = keyof typeof GALLERY_ITEMS;

/**
 * The grid, row by row. `share` is each tile's part of its row's width
 * (a row's shares add up to 1), so the tiles keep their sizes when a filter
 * hides their neighbours.
 */
export const GALLERY_ROWS: readonly { size: "tall" | "short"; tiles: readonly { id: GalleryItemId; share: number }[] }[] = [
  {
    size: "tall",
    tiles: [
      { id: "img-0412", share: 0.4313 },
      { id: "img-0427", share: 0.2857 },
      { id: "odoo-series", share: 0.283 },
    ],
  },
  {
    size: "short",
    tiles: [
      { id: "img-0439", share: 0.2395 },
      { id: "img-0446", share: 0.3464 },
      { id: "img-0453", share: 0.4141 },
    ],
  },
];

export function matchesFilter(item: GalleryItem, filter: GalleryFilter) {
  if (filter === "all") return true;
  if (filter === "events") return item.kind === "folder";
  const tags = item.kind === "folder" ? item.tags : item.photo.tags;
  return tags.includes(filter);
}

const dayMonthYear = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dubai",
});

const toDate = (date: string) => new Date(`${date}T12:00:00+04:00`);

/** `09 NOV 2025`, or `01–08 JUN 2026` for a run of days in one month. */
export function formatGalleryDate(date: string, endDate?: string) {
  const start = dayMonthYear.format(toDate(date)).toUpperCase();
  if (!endDate) return start;
  const end = dayMonthYear.format(toDate(endDate)).toUpperCase();
  if (start.slice(2) === end.slice(2)) return `${start.slice(0, 2)}–${end}`;
  return `${start} – ${end}`;
}
