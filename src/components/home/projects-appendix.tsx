import { Suspense } from "react";
import { ArchitectureExplorer } from "@/components/projects/architecture-explorer";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { projects } from "@/data/projects";
import { GitHubActivity, GitHubActivitySkeleton } from "./github-activity";

/** After the projects film: the filterable list, the architecture explorer and GitHub. */
export function ProjectsAppendix() {
  const withArchitecture = projects.filter((p) => p.architecture.nodes.length > 0);
  return (
    <section aria-labelledby="all-projects-title" data-thread="cubes" className="section">
      <div className="container-page">
        <h2
          id="all-projects-title"
          className="text-[clamp(2rem,1.2rem+3vw,3.5rem)] font-semibold tracking-[-0.04em]"
        >
          All projects, side by side
        </h2>
        <p className="mt-3 mb-12 max-w-[60ch] text-muted">
          Filter by area, or open the architecture explorer to see how each system fits together.
        </p>
        <ProjectGallery projects={projects} />
        <div className="mt-24" id="architecture">
          <h3 className="text-lg font-semibold tracking-tight text-text">Architecture explorer</h3>
          <p className="mt-2 mb-8 max-w-[60ch] text-sm text-muted">
            Pick a project, then select a component to see what it&apos;s responsible for in that
            system and what it connects to.
          </p>
          <ArchitectureExplorer projects={withArchitecture} initialSlug="interview-mirror" />
        </div>
        <div className="mt-24">
          <h3 className="text-lg font-semibold tracking-tight text-text">Recently on GitHub</h3>
          <p className="mt-2 mb-8 max-w-[60ch] text-sm text-muted">
            Public projects, most recently updated first.
          </p>
          <Suspense fallback={<GitHubActivitySkeleton />}>
            <GitHubActivity />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
