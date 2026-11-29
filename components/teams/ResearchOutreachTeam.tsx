import { TrioTeam } from "./TrioTeam";

export function ResearchOutreachTeam() {
  return (
    <TrioTeam
      id="research-outreach-team-heading"
      heading="The Research & Outreach Team"
      cardDir="/images/teams/research/cards"
      cardVersion="v1"
      members={[
        { name: "Hani Moustafa", role: "Research Director", slug: "hani", note: "digs deeper" },
        { name: "Haniya Wasim", role: "Head of Outreach", slug: "haniya", note: "spreads the word" },
        { name: "Iswarya K.", role: "Deputy Head of Outreach", slug: "iswarya", note: "builds bridges" },
      ]}
    />
  );
}
