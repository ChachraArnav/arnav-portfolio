import { Scene } from "@/components/effects/scene";
import { Frame, win } from "@/components/effects/scene-fx";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { TagList } from "@/components/ui/tag";
import { experience, formatPeriod } from "@/data/experience";

/** Chapter 2 as a pinned scene: the co-op card lands, its work lights up, then the other roles. */
export function ExperienceScene() {
  const coop = experience.find((e) => e.emphasis === "primary");
  const others = experience.filter((e) => e.emphasis === "secondary");
  if (!coop) return null;
  const period = formatPeriod(coop.start, coop.end);
  const n = coop.highlights.length;

  return (
    <Scene id="experience" labelledBy="experience-title" screens={4} thread="experience">
      {/* 1. Title */}
      <Frame a={-0.05} b={0.2} className="container-page flex flex-col justify-center">
        <ChapterMark n={2} label="Experience" />
        <h2
          id="experience-title"
          className="mt-6 text-[clamp(3rem,1.5rem+7vw,8.5rem)] leading-[0.9] font-semibold tracking-[-0.05em]"
        >
          Where it <span className="holo-text">started.</span>
        </h2>
        <p className="mt-6 max-w-[52ch] text-lg text-muted">
          Technical work first. Customer-facing roles after, where I learned to lead a shift and
          solve problems with people waiting.
        </p>
      </Frame>

      {/* 2. The co-op card tilts up into place, then each piece of work lights up */}
      <Frame a={0.18} b={0.8} className="container-page flex flex-col justify-center">
        <article
          aria-labelledby={`${coop.id}-title`}
          className="fx fx-tilt holo-edge grid gap-8 rounded-[var(--radius-panel)] bg-surface p-6 md:grid-cols-12 md:p-10"
          style={win(0.18, 0.34)}
        >
          <header className="md:col-span-4">
            {period ? <p className="text-xs text-subtle">{period}</p> : null}
            <h3
              id={`${coop.id}-title`}
              className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl"
            >
              {coop.role}
            </h3>
            <p className="mt-2 text-muted">{coop.organization}</p>
            {coop.division ? <p className="text-sm text-subtle">{coop.division}</p> : null}
            <div className="mt-6">
              <TagList
                items={coop.technologies}
                label={`Technologies used at ${coop.organization}`}
              />
            </div>
          </header>
          <div className="md:col-span-7 md:col-start-6">
            <p className="text-lg text-text">{coop.summary}</p>
            <ul className="mt-6 space-y-3">
              {coop.highlights.map((item, i) => {
                const a = 0.36 + (i / n) * 0.36;
                return (
                  <li
                    key={item}
                    className="fx fx-rise relative pl-6 text-sm text-muted md:text-base"
                    style={win(a, a + 0.06)}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-[0.65em] left-0 h-px w-3"
                      style={{ background: "var(--holo)" }}
                    />
                    {item}
                  </li>
                );
              })}
            </ul>
          </div>
        </article>
      </Frame>

      {/* 3. Customer-facing roles */}
      <Frame a={0.78} b={1.05} className="container-page flex flex-col justify-center">
        <p className="fx fx-rise text-sm text-muted" style={win(0.78, 0.84)}>
          Before and alongside the code
        </p>
        <ul className="mt-6 grid gap-5 md:grid-cols-2">
          {others.map((entry, i) => {
            const p = formatPeriod(entry.start, entry.end);
            return (
              <li
                key={entry.id}
                className="fx fx-tilt holo-edge rounded-[var(--radius-panel)] bg-surface p-6 md:p-8"
                style={win(0.8 + i * 0.06, 0.92 + i * 0.06)}
              >
                {p ? <p className="text-xs text-subtle">{p}</p> : null}
                <h3 className="mt-2 text-xl font-semibold tracking-tight md:text-2xl">
                  {entry.role}
                </h3>
                <p className="text-muted">{entry.organization}</p>
                <p className="mt-4 text-sm text-muted">{entry.summary}</p>
              </li>
            );
          })}
        </ul>
      </Frame>
    </Scene>
  );
}
