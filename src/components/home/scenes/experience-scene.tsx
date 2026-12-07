import { Scene } from "@/components/effects/scene";
import { Frame, Line, rise } from "@/components/effects/scene-fx";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { experience, formatPeriod } from "@/data/experience";

/** Chapter 2: the title, the co-op, what I did there, then the other roles. Four steps. */
export function ExperienceScene() {
  const coop = experience.find((e) => e.emphasis === "primary");
  const others = experience.filter((e) => e.emphasis === "secondary");
  if (!coop) return null;
  const period = formatPeriod(coop.start, coop.end);

  return (
    <Scene
      id="experience"
      labelledBy="experience-title"
      screens={4.4}
      steps={4}
      thread="experience"
    >
      <Frame a={0} b={0} className="container-page flex flex-col justify-center">
        <div {...rise(0)}>
          <ChapterMark n={2} label="Experience" />
        </div>
        <h2 id="experience-title" className="display mt-8">
          <Line at={0}>Where it</Line>
          <Line at={0} delay={1}>
            <span className="holo-text">started.</span>
          </Line>
        </h2>
        <p {...rise(0, 3)} className={`${rise(0).className} mt-8 max-w-[48ch] text-lg text-muted`}>
          Technical work first, then the customer-facing roles where I learned to lead a shift and
          solve problems with people waiting.
        </p>
      </Frame>

      <Frame a={1} b={2} className="container-page flex flex-col justify-center">
        <p {...rise(1)} className={`${rise(1).className} eyebrow`}>
          {period}, {coop.organization}, {coop.division}
        </p>
        <h3 className="title mt-6 max-w-[16ch]">
          <Line at={1} delay={1}>
            {coop.role}
          </Line>
        </h3>
        <div className="mt-10 grid gap-10 md:grid-cols-12">
          <p {...rise(1, 3)} className={`${rise(1).className} text-lg text-text md:col-span-5`}>
            {coop.summary}
            <span className="mt-6 block text-sm text-subtle">
              {coop.technologies.join("  /  ")}
            </span>
          </p>
          <ul className="md:col-span-6 md:col-start-7">
            {coop.highlights.map((item, i) => (
              <li
                key={item}
                {...rise(2, i)}
                className={`${rise(2).className} border-b border-line py-3 text-muted first:border-t`}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Frame>

      <Frame a={3} b={3} className="container-page flex flex-col justify-center">
        <p {...rise(3)} className={`${rise(3).className} eyebrow`}>
          Before and alongside the code
        </p>
        <ul className="mt-10">
          {others.map((entry, i) => (
            <li
              key={entry.id}
              className="grid gap-4 border-b border-line py-8 first:border-t md:grid-cols-12"
            >
              <div className="md:col-span-6">
                <Line at={3} delay={i * 2} className="title">
                  {entry.role}
                </Line>
                <p {...rise(3, i * 2 + 1)} className={`${rise(3).className} mt-2 text-muted`}>
                  {entry.organization}
                </p>
              </div>
              <p
                {...rise(3, i * 2 + 2)}
                className={`${rise(3).className} text-muted md:col-span-5 md:col-start-8`}
              >
                {entry.summary}
              </p>
            </li>
          ))}
        </ul>
      </Frame>
    </Scene>
  );
}
