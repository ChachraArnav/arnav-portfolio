import type { CSSProperties } from "react";
import { HOLO } from "@/lib/palette";

/** The film's ray colours: the chrome's sheen, in spectrum order. */
const RAYS = HOLO;

/**
 * The small "Chapter N · Name" line above a section title. The site reads as
 * one film, so sections are numbered chapters, each lit in its ray's colour.
 */
export function ChapterMark({ n, label }: { n: number; label: string }) {
  const ray = RAYS[(n - 1) % RAYS.length];
  return (
    <p
      className="chapter-mark flex items-center gap-3 text-sm text-muted"
      style={{ "--ray": ray } as CSSProperties}
    >
      <span className="chapter-dot" aria-hidden="true" />
      <span>
        Chapter {n}
        <span className="sr-only">:</span>
        <span aria-hidden="true" className="mx-2 text-subtle">
          /
        </span>
        {label}
      </span>
    </p>
  );
}
