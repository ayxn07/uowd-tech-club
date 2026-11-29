// The teams in the hero's team menu, top to bottom, in the same order as the
// boards on the Teams page. `target` is the id of each board's heading.
export const MENU_TEAMS = [
  { key: "core", label: "Core Team", target: "core-team-heading" },
  { key: "programming", label: "Programming Team", target: "programming-team-heading" },
  { key: "ai", label: "AI Team", target: "ai-team-heading" },
  { key: "cyber", label: "Cyber Team", target: "cyber-team-heading" },
  { key: "events", label: "Events Team", target: "events-team-heading" },
  { key: "media", label: "Media Team", target: "media-team-heading" },
  { key: "projects", label: "Projects Team", target: "projects-team-heading" },
  { key: "research", label: "Research & Outreach Team", target: "research-outreach-team-heading" },
] as const;

export type MenuTeamKey = (typeof MENU_TEAMS)[number]["key"];
