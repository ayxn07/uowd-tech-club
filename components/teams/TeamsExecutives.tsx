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

export const CYBER_EXECUTIVES: Executive[] = [
  "Khanika Kailash Gurbaxani",
  "Ekmaan Kaur",
  "Praveena Pradeep",
  "Sifan Soboka",
  "Lauro Luciano",
  "Muhammad Saad",
  "Muhammad Haseeb",
  "Kristine Ryana",
  "Lloyd Lewis",
  "Himanshi Devkishan Mehtani",
  "Fatima Faiq",
  "Zafirah Fathima",
  "Burhauddin Raja",
].map((name) => ({ name, role: "Cyber Executive" }));

export const EVENTS_EXECUTIVES: Executive[] = [
  "Vrinda Gajjar",
  "Jasil Riyas",
  "Humairah Palekar",
  "Kashish Salia",
  "Haroon Bin Saqib",
  "Kashvi Whabi",
  "Sama Asharaf",
  "Sana Saleem",
  "Liyana Sahar",
  "Astha Lala",
  "Ria Choudhary",
  "Rahil Akbar",
].map((name) => ({ name, role: "Events Executive" }));

// Each column holds one role, read top to bottom.
export const MEDIA_EXECUTIVES: Executive[] = [
  { name: "Farida Younis", role: "Comms Officer" },
  { name: "Aadith Nair", role: "Videographer" },
  { name: "Zane Dsouza", role: "Media Executive" },
  { name: "Samrath", role: "Graphic Designer" },
  { name: "Yugashree", role: "Comms Officer" },
  { name: "Harini", role: "Videographer" },
  { name: "Enora Ferrao", role: "Media Executive" },
  { name: "Isra", role: "Graphic Designer" },
  { name: "Amen Navas", role: "Videographer" },
  { name: "Akshith", role: "Videographer" },
  { name: "Kelyn Kattekola", role: "Media Executive" },
  { name: "Sanjana", role: "Graphic Designer" },
];

export const OUTREACH_EXECUTIVES: Executive[] = [
  "Kahini Basu",
  "Selaru Daniel",
  "Nikhil",
].map((name) => ({ name, role: "Outreach Executive" }));

/**
 * A plain white strip between two team boards, listing that team's
 * executives four to a row (or three, as a single row).
 */
export function TeamsExecutives({ id, executives, columns = 4 }: {
  /** Id of the strip's heading, which labels it. */
  id: string;
  executives: Executive[];
  columns?: 3 | 4;
}) {
  return (
    <section className="section-light utc-teams-executives" aria-labelledby={id}>
      <div className="utc-teams-executives-inner">
        <h2 id={id} className="utc-teams-executives-heading">
          The executives.
        </h2>
        <ol className="utc-teams-executives-list" data-columns={columns}>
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
