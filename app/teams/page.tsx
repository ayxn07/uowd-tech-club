import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { preload } from "react-dom";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { TeamsHeading } from "@/components/teams/TeamsHeading";
import { TeamMenu } from "@/components/teams/TeamMenu";
import { CoreTeam } from "@/components/teams/CoreTeam";
import { ProgrammingTeam } from "@/components/teams/ProgrammingTeam";
import {
  AI_EXECUTIVES,
  CYBER_EXECUTIVES,
  EVENTS_EXECUTIVES,
  MEDIA_EXECUTIVES,
  OUTREACH_EXECUTIVES,
  PROGRAMMING_EXECUTIVES,
  PROJECT_EXECUTIVE_GROUPS,
  TeamsExecutives,
} from "@/components/teams/TeamsExecutives";
import { AiTeam } from "@/components/teams/AiTeam";
import { CyberTeam } from "@/components/teams/CyberTeam";
import { EventsTeam } from "@/components/teams/EventsTeam";
import { MediaTeam } from "@/components/teams/MediaTeam";
import { ProjectsTeam } from "@/components/teams/ProjectsTeam";
import { ResearchOutreachTeam } from "@/components/teams/ResearchOutreachTeam";
import "./teams.css";

const CUTOUT = "/images/teams/utc-team-cutout-2026-27";
const CUTOUT_WIDTHS = [960, 1440, 1920, 2560, 3200, 3840];
// Mirrors .utc-teams-cutout's width in teams.css.
const CUTOUT_SIZES = "(max-width: 700px) 100vw, min(calc(max(calc(100vh - 3.75rem), 50.12vw) * 1.1093), 96vw)";

export const metadata: Metadata = pageMetadata({
  title: "Teams",
  description: "Meet the UOWD Tech Club 2026–27 team: the board and the AI, programming, cybersecurity, projects, research, media and events teams.",
  path: "/teams",
});

export default function TeamsPage() {
  // The backdrop is a CSS background, which the browser would otherwise only
  // find after the stylesheet loads. Fetch it alongside the HTML instead.
  preload("/images/teams/teams-panorama-backdrop.avif", { as: "image", fetchPriority: "high" });
  return (
    <main className="utc-teams">
      {/* The navbar only shows over the hero; it stays hidden for the sections below. */}
      <section className="utc-teams-hero" aria-labelledby="teams-heading" data-header-region>
        <div className="utc-teams-backdrop" aria-hidden="true" />
        <h1 id="teams-heading" className="sr-only">Meet the team — 2026–27</h1>
        <TeamsHeading />
        {/* Pre-sized WebP copies of the 27 MB, 6000px PNG, so the browser
            picks the smallest one that is sharp at the photo's displayed
            width. They are static files: nothing is resized on request. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="utc-teams-cutout"
          src={`${CUTOUT}-1920.avif`}
          srcSet={CUTOUT_WIDTHS.map((width) => `${CUTOUT}-${width}.avif ${width}w`).join(", ")}
          sizes={CUTOUT_SIZES}
          alt="The fourteen members of the 2026–27 UOWD Tech Club team."
          width={6000}
          height={3375}
          loading="eager"
          fetchPriority="high"
        />
        <div className="utc-teams-bottom-fade" aria-hidden="true" />
      </section>
      {/* One grid backdrop behind the team boards; each board is its own section.
          Each executives strip splits it, with the boards carrying on below. */}
      <div className="utc-teams-grid-section utc-teams-grid-section-before-light">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <CoreTeam />
        <ProgrammingTeam />
      </div>
      <TeamsExecutives id="programming-executives-heading" executives={PROGRAMMING_EXECUTIVES} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-before-light">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <AiTeam />
      </div>
      <TeamsExecutives id="ai-executives-heading" executives={AI_EXECUTIVES} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-before-light">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <CyberTeam />
      </div>
      <TeamsExecutives id="cyber-executives-heading" executives={CYBER_EXECUTIVES} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-before-light">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <EventsTeam />
      </div>
      <TeamsExecutives id="events-executives-heading" executives={EVENTS_EXECUTIVES} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-before-light utc-teams-grid-section-trio-above-strip">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <MediaTeam />
      </div>
      <TeamsExecutives id="media-executives-heading" executives={MEDIA_EXECUTIVES} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-before-light utc-teams-grid-section-trio-below-strip utc-teams-grid-section-trio-above-strip">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <ProjectsTeam />
      </div>
      <TeamsExecutives id="project-executives-heading" groups={PROJECT_EXECUTIVE_GROUPS} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-before-light utc-teams-grid-section-trio-below-strip utc-teams-grid-section-trio-above-strip">
        <div className="utc-teams-grid-layer" aria-hidden="true">
          <InteractiveGrid />
        </div>
        <ResearchOutreachTeam />
      </div>
      <TeamsExecutives id="outreach-executives-heading" executives={OUTREACH_EXECUTIVES} columns={3} />
      <div className="utc-teams-grid-section utc-teams-grid-section-after-light utc-teams-grid-section-end" aria-hidden="true">
        <div className="utc-teams-grid-layer">
          <InteractiveGrid mergeEdgeRow />
        </div>
      </div>
      {/* Pinned to the screen's corner, like the Enable audio button, on every section. */}
      <TeamMenu />
    </main>
  );
}
