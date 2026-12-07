import { Scene } from "@/components/effects/scene";
import { Frame, win } from "@/components/effects/scene-fx";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { education } from "@/data/experience";
import { HOLO } from "@/lib/palette";

const STATEMENT =
  "I like practical problems: *messy data,* real users, and software that has to *work every time.*";

const DIRECTIONS = [
  "Full-stack web applications",
  "Data analysis and machine learning",
  "AI tools",
];

/** Chapter 1 as a pinned scene: the statement lights up, then the path, then what I build. */
export function AboutScene() {
  const words = STATEMENT.split(" ");
  const georgian = education.find((e) => e.id === "georgian");
  const lakehead = education.find((e) => e.id === "lakehead");

  return (
    <Scene id="about" labelledBy="about-title" screens={4} thread="about">
      {/* 1. The statement, word by word */}
      <Frame a={-0.05} b={0.34} className="container-page flex flex-col justify-center">
        <div className="max-w-[56rem]">
          <ChapterMark n={1} label="About" />
          <h2 id="about-title" className="sr-only">
            About
          </h2>
          <p className="mt-8 text-[clamp(2.4rem,1rem+4.6vw,5.5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
            <span className="sr-only">{STATEMENT.replace(/\*/g, "")}</span>
            {words.map((raw, i) => {
              const accent = raw.startsWith("*");
              const start = 0.02 + (i / words.length) * 0.24;
              return (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`fx fx-word inline-block ${accent ? "holo-text" : ""}`}
                  style={win(start, start + 0.04)}
                >
                  {raw.replace(/\*/g, "")}&nbsp;
                </span>
              );
            })}
          </p>
        </div>
      </Frame>

      {/* 2. The path: Georgian to Lakehead */}
      <Frame a={0.32} b={0.66} className="container-page flex flex-col justify-center">
        <p className="fx fx-rise text-sm text-muted" style={win(0.32, 0.4)}>
          The path so far
        </p>
        <div className="mt-8 grid items-center gap-6 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <div
            className="fx fx-rise holo-edge rounded-[var(--radius-panel)] bg-surface p-6 md:p-8"
            style={win(0.34, 0.42)}
          >
            <p className="text-xs text-subtle">{georgian?.status}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
              {georgian?.institution}
            </p>
            <p className="mt-1 text-muted">{georgian?.credential}</p>
          </div>
          <div aria-hidden="true" className="relative hidden h-px w-40 bg-line md:block">
            <span
              className="fx fx-draw absolute inset-0"
              style={win(0.4, 0.5, { background: "var(--holo)" })}
            />
          </div>
          <div
            className="fx fx-rise holo-edge rounded-[var(--radius-panel)] bg-surface p-6 md:p-8"
            style={win(0.46, 0.54)}
          >
            <p className="text-xs text-subtle">{lakehead?.status}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
              {lakehead?.institution}
            </p>
            <p className="mt-1 text-muted">{lakehead?.credential}</p>
          </div>
        </div>
        <p className="fx fx-rise mt-10 max-w-[62ch] text-lg text-muted" style={win(0.5, 0.58)}>
          I started in Computer Programming at Georgian College, graduating with honours, then moved
          into the Honours Computer Science degree at Lakehead University through the
          Georgian–Lakehead pathway. I&apos;m now in my final year and graduate in April 2027.
        </p>
      </Frame>

      {/* 3. Where coursework met real operations, and what I build now */}
      <Frame a={0.64} b={1.05} className="container-page flex flex-col justify-center">
        <p
          className="fx fx-rise max-w-[62ch] text-lg text-muted md:text-xl"
          style={win(0.64, 0.72)}
        >
          My co-op with York Region&apos;s Paramedic and Senior Services was where the coursework
          met real operations, and showed me how much reliability matters when other people act on
          your numbers.
        </p>
        <p className="fx fx-rise mt-10 text-sm text-muted" style={win(0.7, 0.76)}>
          Since then I&apos;ve been building in three directions
        </p>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {DIRECTIONS.map((d, i) => (
            <li
              key={d}
              className="fx fx-tilt holo-edge rounded-[var(--radius-panel)] bg-surface p-6 md:p-8"
              style={win(0.72 + i * 0.06, 0.84 + i * 0.06)}
            >
              <span
                className="block size-2.5 rounded-full"
                style={{ background: HOLO[i * 2], boxShadow: `0 0 14px ${HOLO[i * 2]}` }}
                aria-hidden="true"
              />
              <span className="mt-6 block text-2xl leading-tight font-semibold tracking-tight md:text-3xl">
                {d}
              </span>
            </li>
          ))}
        </ul>
      </Frame>
    </Scene>
  );
}
