import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Scene } from "@/components/effects/scene";
import { Frame, Line, rise } from "@/components/effects/scene-fx";
import type { ThreadShape } from "@/components/effects/thread/engine";
import { projectShape } from "@/components/effects/thread/shapes";
import { ProjectPreview } from "@/components/projects/project-preview";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { projects } from "@/data/projects";
import type { Project } from "@/types/content";

/** A project's still: its recording's poster, a screenshot, or its drawn preview. */
function Still({ project }: { project: Project }) {
  const src = project.video?.poster ?? project.screenshots.find((s) => s.src)?.src ?? null;
  if (!src) {
    return (
      <div className="absolute inset-0 p-8">
        <ProjectPreview kind={project.preview} />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="(min-width: 1024px) 60vw, 100vw"
      className="object-cover object-top"
    />
  );
}

/** Step 0 is the title; each project after it gets one step. */
const STEPS: ThreadShape[] = [
  projectShape(projects[0].slug),
  ...projects.map((p) => projectShape(p.slug)),
];
const total = String(projects.length).padStart(2, "0");

/** Chapter 3: one project per screen. */
export function ProjectsScene() {
  return (
    <Scene
      id="projects"
      labelledBy="projects-title"
      screens={1.2 + projects.length * 1.1}
      steps={STEPS.length}
      threadSteps={STEPS}
    >
      <Frame a={0} b={0} className="container-page flex flex-col justify-center">
        <div {...rise(0)}>
          <ChapterMark n={3} label="Projects" />
        </div>
        <h2 id="projects-title" className="display mt-8">
          <Line at={0}>Each colour</Line>
          <Line at={0} delay={1}>
            is a <span className="holo-text">project.</span>
          </Line>
        </h2>
        <p {...rise(0, 3)} className={`${rise(0).className} mt-8 max-w-[44ch] text-lg text-muted`}>
          One per screen. Each has a full case study: the problem, the architecture and what was
          hard.
        </p>
      </Frame>

      {projects.map((project, i) => {
        const at = i + 1;
        return (
          <Frame
            key={project.slug}
            a={at}
            b={at}
            className="container-page grid content-center items-center gap-10 lg:grid-cols-12 lg:gap-14"
          >
            <div className="lg:col-span-5">
              <p {...rise(at)} className={`${rise(at).className} eyebrow`}>
                {String(at).padStart(2, "0")} / {total}
                <span className="ml-4 text-subtle">{project.context}</span>
              </p>
              <h3 className="title mt-6">
                <Line at={at} delay={1}>
                  {project.title}
                </Line>
              </h3>
              <p
                {...rise(at, 3)}
                className={`${rise(at).className} mt-6 max-w-[42ch] text-lg text-muted`}
              >
                {project.tagline}
              </p>
              <div {...rise(at, 5)} className={`${rise(at).className} mt-9 flex flex-wrap gap-3`}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-text px-6 text-sm font-medium text-bg"
                >
                  Read the case study
                  <ArrowUpRight
                    size={15}
                    aria-hidden
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
                {project.demo.url ? (
                  <a
                    href={project.demo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center rounded-full px-5 text-sm text-muted underline decoration-line-strong underline-offset-4 hover:text-text"
                  >
                    Live demo
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </div>
            <div
              className={`wipe at-${at} relative aspect-[16/10] overflow-hidden rounded-[var(--radius-panel)] bg-surface lg:col-span-7`}
            >
              <div className="absolute inset-0">
                <Still project={project} />
              </div>
            </div>
          </Frame>
        );
      })}
    </Scene>
  );
}
