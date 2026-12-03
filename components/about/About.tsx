import { ThemedImage } from "@/components/site/ThemedImage";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { RevealOnScroll } from "./RevealOnScroll";
import "./AboutHighlights.css";
import "./AboutReadability.css";

const PILLARS = [
  {
    number: "01",
    title: "Learn",
    body: "Workshops led by members, from first code to full-stack.",
  },
  {
    number: "02",
    title: "Build",
    body: "Hackathons and team projects that ship.",
  },
  {
    number: "03",
    title: "Connect",
    body: "Meetups and talks with members and industry.",
  },
];

export function About() {
  return (
    <section
      className="section-light about-section relative min-h-svh overflow-x-clip"
      aria-labelledby="about-heading"
    >
      {/* No chevron on phones (below 640px, Tailwind's sm). */}
      <InteractiveGrid dissolveRows={5} dissolveMinWidth={640} />

      <RevealOnScroll replayOnNavigation="/" className="about relative flex min-h-svh flex-col px-10 pt-32 pb-16 sm:pt-48">
        <div className="grid min-w-0 flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="about-copy">
            {/* Marked so the grid's chevron above stays clear of them. */}
            <p className="hero-label" data-dissolve-clear>&gt;_ ABOUT UTC</p>
            <h2 id="about-heading" className="about-heading mt-6" data-dissolve-clear>
              A <span className="hl">club</span> run
              <br />
              by <span className="hl">students</span>,
              <br />
              for <span className="hl">builders</span>
            </h2>
            <p className="hero-body about-description mt-8">
              UOWD Tech Club is the student-led tech community at the
              University of Wollongong in Dubai. Members from every degree join
              teams for programming, design, media and more, then put what they
              learn to work.
            </p>
          </div>

          {/* A border can't follow clip-path corners, so the frame is a cobalt
              plate with the photo inset 6px on top, both chamfered. */}
          <div className="about-photo relative h-[62svh] min-h-[22rem]">
            <div className="chamfer absolute inset-0 bg-cobalt" />
            <div className="chamfer chamfer-inner absolute inset-[6px]">
              <ThemedImage
                src="/images/about/utc-about-lab.avif"
                alt="Club members working together on a laptop and a robot car kit in a campus lab"
                fill
                sizes="50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="about-pillars mt-14 grid grid-cols-1 border-4 border-cobalt xl:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <div
              key={pillar.number}
              className={`min-w-0 px-6 py-8 sm:px-10 ${index === 0 ? "" : "border-t-4 border-cobalt xl:border-t-0 xl:border-l-4"}`}
            >
              <h3 className="about-pillar-title">
                <span className="about-pillar-number">{pillar.number}</span>
                {pillar.title}
              </h3>
              <p className="about-pillar-body mt-4 max-w-[22rem]">{pillar.body}</p>
            </div>
          ))}
        </div>
      </RevealOnScroll>
    </section>
  );
}
