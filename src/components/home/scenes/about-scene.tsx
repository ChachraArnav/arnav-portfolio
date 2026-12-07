import { Scene } from "@/components/effects/scene";
import { Frame, Line, rise } from "@/components/effects/scene-fx";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { education } from "@/data/experience";

const DIRECTIONS = [
  "Full-stack web applications",
  "Data analysis and machine learning",
  "AI tools",
];

/** Chapter 1: the statement, the path, and what I build now. Three steps. */
export function AboutScene() {
  const georgian = education.find((e) => e.id === "georgian");
  const lakehead = education.find((e) => e.id === "lakehead");
  const path = [georgian, lakehead].filter((e) => e !== undefined);

  return (
    <Scene id="about" labelledBy="about-title" screens={3.6} steps={3} thread="about">
      <Frame a={0} b={0} className="container-page flex flex-col justify-center">
        <div {...rise(0)}>
          <ChapterMark n={1} label="About" />
        </div>
        <h2 id="about-title" className="display mt-8 max-w-[14ch]">
          <span className="sr-only">
            I like practical problems: messy data, real users, and software that has to work every
            time.
          </span>
          <span aria-hidden="true">
            <Line at={0}>I like practical</Line>
            <Line at={0} delay={1}>
              problems: <span className="holo-text">messy</span>
            </Line>
            <Line at={0} delay={2}>
              data, real users,
            </Line>
            <Line at={0} delay={3} className="text-muted">
              and software that
            </Line>
            <Line at={0} delay={4} className="text-muted">
              has to work every time.
            </Line>
          </span>
        </h2>
      </Frame>

      <Frame a={1} b={1} className="container-page flex flex-col justify-center">
        <p {...rise(1)} className={`${rise(1).className} eyebrow`}>
          The path so far
        </p>
        <ol className="mt-10">
          {path.map((e, i) => (
            <li key={e.id} className="border-b border-line py-6 first:border-t md:py-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
                <Line at={1} delay={i * 2} className="title">
                  {e.institution}
                </Line>
                <p {...rise(1, i * 2 + 1)} className={`${rise(1).className} text-right text-muted`}>
                  {e.credential}
                  <span className="block text-sm text-subtle">{e.status}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p {...rise(1, 5)} className={`${rise(1).className} mt-10 max-w-[60ch] text-lg text-muted`}>
          Computer Programming at Georgian College, with honours, then the Honours Computer Science
          degree at Lakehead through the Georgian–Lakehead pathway. Final year now; I graduate in
          April 2027.
        </p>
      </Frame>

      <Frame a={2} b={2} className="container-page flex flex-col justify-center">
        <p
          {...rise(2)}
          className={`${rise(2).className} max-w-[58ch] text-lg text-muted md:text-xl`}
        >
          My co-op with York Region&apos;s Paramedic and Senior Services was where the coursework
          met real operations, and showed me how much reliability matters when other people act on
          your numbers. Since then I&apos;ve been building in three directions.
        </p>
        <ul className="mt-12">
          {DIRECTIONS.map((d, i) => (
            <li key={d} className="border-b border-line py-4 first:border-t md:py-5">
              <Line at={2} delay={2 + i * 2} className="title">
                {d}
              </Line>
            </li>
          ))}
        </ul>
      </Frame>
    </Scene>
  );
}
