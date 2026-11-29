type Executive = { name: string; role: string };

export const PROGRAMMING_EXECUTIVES: Executive[] = [
  { name: "Valliammai Palaniappan", role: "Senior Programming Executive" },
  { name: "Muhsina Fathima", role: "Programming Executive" },
  { name: "Arwin Saji", role: "Programming Executive" },
  { name: "Abbas Murtaza", role: "Programming Executive" },
  { name: "Tanvi Mehta", role: "Programming Executive" },
  { name: "Mark Thimotee", role: "Programming Executive" },
  { name: "Navnisha Konath", role: "Programming Executive" },
  { name: "Sai Tenneti", role: "Programming Executive" },
];

export const AI_EXECUTIVES: Executive[] = [
  "Mathushawlika Muthukumar",
  "Mohamed Ayoujil",
  "Amina Fathima",
  "Maximuz Dias",
  "Hiya Chopra",
  "Shuaib Parker",
  "Heebah Qaiser",
  "Siddhi Sharda",
  "Imaad Imtyaz Kotadia",
  "Nakul Malhotra",
  "Tarishi Popli",
  "Rose Maria Henry",
].map((name) => ({ name, role: "AI Executive" }));

// Placeholders until the cyber executives' names arrive; replace each in place.
export const CYBER_EXECUTIVES: Executive[] = [
  "One", "Two", "Three", "Four", "Five", "Six", "Seven",
  "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen",
].map((number) => ({ name: `Member ${number}`, role: "Cyber Executive" }));

/**
 * A plain white strip between two team boards, listing that team's
 * executives four to a row.
 */
export function TeamsExecutives({ id, executives }: {
  /** Id of the strip's heading, which labels it. */
  id: string;
  executives: Executive[];
}) {
  return (
    <section className="section-light utc-teams-executives" aria-labelledby={id}>
      <div className="utc-teams-executives-inner">
        <h2 id={id} className="utc-teams-executives-heading">
          The executives.
        </h2>
        <ol className="utc-teams-executives-list">
          {executives.map(({ name, role }, index) => (
            <li key={`${index}-${name}`}>
              <span className="utc-teams-executives-number">
                {String(index + 1).padStart(2, "0")} / {role}
              </span>
              <span className="utc-teams-executives-name">{name}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
