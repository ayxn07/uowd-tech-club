import { PairTeam } from "./PairTeam";

export function CyberTeam() {
  return (
    <PairTeam
      id="cyber-team-heading"
      heading="The Cyber Team"
      cardDir="/images/teams/cyber/cards"
      head={{ name: "Suhayb", role: "Head of Cyber", slug: "suhayb", note: "keeps us safe" }}
      deputy={{ name: "Maryam", role: "Deputy Head of Cyber", slug: "maryam", note: "stops the hacks" }}
    />
  );
}
