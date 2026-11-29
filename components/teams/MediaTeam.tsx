import { TrioTeam } from "./TrioTeam";

export function MediaTeam() {
  return (
    <TrioTeam
      id="media-team-heading"
      heading="The Media Team"
      cardDir="/images/teams/media/cards"
      members={[
        { name: "Anjali", role: "Head of Media", slug: "anjali", note: "frames it all" },
        { name: "Harshada", role: "Deputy Head of Media", slug: "harshada", note: "shoots it all" },
        { name: "Maria", role: "Deputy Head of Design", slug: "maria", note: "makes it pop" },
      ]}
    />
  );
}
