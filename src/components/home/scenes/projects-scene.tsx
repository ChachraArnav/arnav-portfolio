import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Scene } from "@/components/effects/scene";
import { Frame, win } from "@/components/effects/scene-fx";
import { projectShape } from "@/components/effects/thread/shapes";
import type { ThreadShape } from "@/components/effects/thread/engine";
import { ProjectPreview } from "@/components/projects/project-preview";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { projects } from "@/data/projects";
import { HOLO } from "@/lib/palette";
import type { Project } from "@/types/content";

const INTRO = 0.1;
const SLOT = (1 - INTRO) / projects.length;

/** The still for a project's frame: its recording's poster, a screenshot, or its drawn preview. */
function Still({ project }: { project: Project }) {
  const src = project.video?.poster ?? project.screenshots.find((s) => s.src)?.src ?? null;
  if (!src) return <ProjectPreview kind={project.preview} />;
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="(min-width: 1024px) 58vw, 100vw"
      className="object-cover object-top"
    />
  );
}

/** Which thread shape each twentieth of the scene shows: the project on screen. */
const STEPS: ThreadShape[] = Array.from({ length: 40 }, (_, k) => {
  const p = (k + 0.5) / 40;
  const i = Math.min(projects.length - 1, Math.max(0, Math.floor((p - INTRO) / SLOT)));
  return projectShape(projects[i].slug);
});

/** Chapter 3 as a film: every project takes the whole screen in turn. */
export function ProjectsScene() {
  return (
    <Scene
      id="projects"
      labelledBy="projects-title"
      screens={1 + projects.length * 1.4}
      threadSteps={STEPS}
    >
      <Frame a={-0.05} b={INTRO + 0.02} className="container-page flex flex-col justify-center">
        <ChapterMark n={3} label="Projects" />
        <h2
          id="projects-title"
          className="mt-6 text-[clamp(3rem,1.5rem+7vw,8.5rem)] leading-[0.9] font-semibold tracking-[-0.05em] text-balance"
        >
          Each colour is a <span className="holo-text">project.</span>
        </h2>
        <p className="mt-6 max-w-[52ch] text-lg text-muted">
          Keep scrolling: one project per screen. Each has a full case study.
        </p>
      </Frame>

      {projects.map((project, i) => {
        const a = INTRO + i * SLOT;
        const b = a + SLOT + 0.02;
        const ray = HOLO[i % HOLO.length];
        return (
          <Frame
            key={project.slug}
            a={a}
            b={i === projects.length - 1 ? 1.05 : b}
            className="container-page grid items-center gap-10 py-24 lg:grid-cols-12"
          >
            <div className="relative lg:col-span-5">
              <span
                aria-hidden="true"
                className="outline-index pointer-events-none absolute -top-[0.6em] -left-2 text-[clamp(7rem,14vw,14rem)] leading-none font-semibold tracking-[-0.06em]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <p
                className="fx fx-rise relative flex items-center gap-2 text-sm text-muted"
                style={win(a, a + 0.04)}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: ray, boxShadow: `0 0 14px ${ray}` }}
                  aria-hidden="true"
                />
                {project.context}
              </p>
              <h3
                className="fx fx-rise relative mt-4 text-[clamp(2.6rem,1.2rem+4.4vw,5.5rem)] leading-[0.92] font-semibold tracking-[-0.05em]"
                style={win(a + 0.01, a + 0.05)}
              >
                {project.title}
              </h3>
              <p
                className="fx fx-rise relative mt-5 max-w-[46ch] text-base text-muted md:text-lg"
                style={win(a + 0.02, a + 0.06)}
              >
                {project.tagline}
              </p>
              <div
                className="fx fx-rise relative mt-8 flex flex-wrap gap-3"
                style={win(a + 0.03, a + 0.07)}
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-text px-5 text-sm font-medium text-bg transition-transform hover:scale-[1.03]"
                >
                  Read the case study
                  <ArrowUpRight size={15} aria-hidden />
                </Link>
                {project.demo.url ? (
                  <a
                    href={project.demo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm text-text hover:border-text"
                  >
                    Live demo
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>
            <div className="fx fx-swing lg:col-span-7" style={win(a - 0.02, a + SLOT * 0.9)}>
              <div className="holo-edge relative aspect-[16/10] overflow-hidden rounded-[var(--radius-panel)] bg-surface shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
                <Still project={project} />
              </div>
            </div>
          </Frame>
        );
      })}
    </Scene>
  );
}
