import type { CSSProperties, ReactNode } from "react";

/** A full-stage layer, live while the scene is on steps a..b. */
export function Frame({
  a,
  b,
  className,
  children,
}: {
  a: number;
  b: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-frame={`${a},${b}`} className={`frame ${className ?? ""}`}>
      {children}
    </div>
  );
}

/**
 * Text that slides up from behind an invisible edge when step `at` arrives.
 * `delay` staggers lines in the same step (in 70 ms units).
 */
export function Line({
  at,
  delay = 0,
  className,
  children,
}: {
  at: number;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={`mask ${className ?? ""}`}>
      <span className={`mask-in at-${at}`} style={{ "--d": delay } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}

/** Class + delay for anything that should fade up at step `at`. */
export function rise(at: number, delay = 0): { className: string; style: CSSProperties } {
  return { className: `rise at-${at}`, style: { "--d": delay } as CSSProperties };
}
