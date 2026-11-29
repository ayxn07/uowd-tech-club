import { PairTeam } from "./PairTeam";

export function ProgrammingTeam() {
  return (
    <PairTeam
      id="programming-team-heading"
      heading="The Programming Team"
      cardDir="/images/teams/programming/cards"
      head={{ name: "Arshia Najafi", role: "Head of Programming", slug: "arshia", note: "leads the code" }}
      deputy={{ name: "Mahed Shenava", role: "Deputy Head of Programming", slug: "mahed", note: "fixes the bugs" }}
    />
  );
}
