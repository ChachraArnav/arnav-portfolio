/**
 * Iridescent chrome: silver and white on graphite, with a thin oil-slick sheen
 * of pink, cyan, violet and gold. The 3D scenes and chapter marks use these;
 * everything else reads the CSS tokens in globals.css.
 */
export const INK = "#08090a";
export const SILVER = "#e9e9ec";
export const STEEL = "#9a9ca3";
export const PAPER = "#f1f1f2";

/** The sheen, in spectrum order. */
export const HOLO = ["#ff9bd2", "#ffb8a8", "#ffe08a", "#9ff0d4", "#7fe7ff", "#b9a4ff"];

/** Per-particle colours: mostly silver, a share of each sheen colour. */
export function sheenColor(r: number): string {
  if (r < 0.42) return SILVER;
  if (r < 0.55) return STEEL;
  return HOLO[Math.min(HOLO.length - 1, Math.floor(((r - 0.55) / 0.45) * HOLO.length))];
}
