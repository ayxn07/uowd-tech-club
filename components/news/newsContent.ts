// Stories shown in the News hero. Each one is drawn from the club's own history
// and event lineup (see components/about/clubHistory.ts and
// components/events/eventData.ts) and links to the page that covers it, until
// stories have pages of their own.

export type NewsPhoto = {
  src: string;
  alt: string;
  /** CSS object-position, to keep the subject in frame when the tile crops. */
  position?: string;
};

export const FEATURED_STORY = {
  tag: "Featured",
  kicker: "Hackathon",
  title: "Five hours, one brief: inside the AI Innovators Hackathon",
  summary: "Teams pitched AI-powered ideas to a panel of professors and UOWD Alumni, in collaboration with Kitty’s Café.",
  date: "2026-01-22",
  readTime: "5 min read",
  href: "/about#club-history",
  photo: {
    src: "/images/hero/utc-hero-pitch.png",
    alt: "A student team pitches their hackathon project on stage with a laptop and a prototype",
    position: "68% 40%",
  } satisfies NewsPhoto,
};

export const ANNOUNCEMENT = {
  kicker: "Up next",
  title: "AI & LLMs workshop this Wednesday",
  date: "2026-12-02",
  href: "/events",
};

export const RECAP_STORY = {
  kicker: "Workshop recap",
  title: "Git & GitHub: branches, commits and pull requests",
  href: "/events",
  photo: {
    src: "/images/hero/utc-hero-workshop-v2.png",
    alt: "A student leads a coding workshop in front of a screen of code while members follow on laptops",
    position: "center 40%",
  } satisfies NewsPhoto,
};

export const CLUB_STAT = {
  value: "60",
  label: "Members in 2025–26",
};

// The core team, in the order the Teams page shows them.
export const BOARD = {
  title: "Meet the board",
  href: "/teams",
  members: [
    { name: "Rohan Rao", role: "President", slug: "rohan" },
    { name: "Aaron Abraham", role: "Vice President", slug: "aaron" },
    { name: "Raheel Ahmed", role: "Deputy President", slug: "raheel" },
    { name: "Sumaiya Irfan", role: "Secretary", slug: "sumaiya" },
    { name: "Sanjar Ghazanfar", role: "Coordinator", slug: "sanjar" },
  ],
};

export const TRENDING = [
  { title: "Two awards in one year: Best Event and Student Engagement", href: "/about#club-history" },
  { title: "The Odoo Series: five workshops to one competition", href: "/about#club-history" },
  { title: "WebDev is now the Programming team", href: "/teams" },
];

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dubai",
});

export function formatNewsDate(date: string) {
  return dateFormat.format(new Date(`${date}T12:00:00+04:00`)).toUpperCase();
}
