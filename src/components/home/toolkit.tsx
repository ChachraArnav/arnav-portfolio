import Link from "next/link";
import { getProject } from "@/data/projects";
import { skillGroups } from "@/data/skills";

/** Skills grouped by what they're used for, linked to the project that shows each one. */
export function Toolkit() {
  return (
    <div className="mt-20">
      <h3 id="skills-title" className="mb-2 text-lg font-semibold tracking-tight text-text">
        Toolkit
      </h3>
      <p className="mb-8 max-w-[60ch] text-sm text-muted">
        Grouped by what I use them for. Where a skill shows up in a project, it links there.
      </p>
      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group) => (
          <section key={group.id} aria-labelledby={`skills-${group.id}`} className="reveal">
            <h4
              id={`skills-${group.id}`}
              className="mb-3 border-b border-line pb-2 text-sm font-medium text-text"
            >
              {group.label}
            </h4>
            <ul className="space-y-1.5">
              {group.skills.map((skill) => {
                const first = skill.projects?.[0];
                const project = first ? getProject(first) : undefined;
                return (
                  <li
                    key={skill.name}
                    className="flex items-baseline justify-between gap-4 text-sm"
                  >
                    <span className="text-muted">{skill.name}</span>
                    {project ? (
                      <Link
                        href={`/projects/${project.slug}`}
                        className="shrink-0 text-xs text-subtle hover:text-accent"
                        aria-label={`${skill.name} used in ${project.title}`}
                      >
                        {project.title}
                      </Link>
                    ) : skill.experience?.includes("york-region") ? (
                      <span className="shrink-0 text-xs text-subtle">York Region co-op</span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
