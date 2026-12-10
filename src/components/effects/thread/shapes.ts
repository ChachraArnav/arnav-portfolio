import type { ThreadShape } from "./engine";

/** The shape the background thread takes for each project. */
const BY_PROJECT: Record<string, ThreadShape> = {
  "interview-mirror": "mirror",
  marketlens: "terrain",
  "pocket-analyst": "cubes",
  "academic-decoder": "book",
  nutritrack: "donut",
};

export function projectShape(slug: string): ThreadShape {
  return BY_PROJECT[slug] ?? "about";
}
