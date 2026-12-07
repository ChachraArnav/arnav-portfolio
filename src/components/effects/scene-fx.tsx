import type { CSSProperties, ReactNode } from "react";

/** Style helper: the window (start, end) in scene progress an .fx element animates over. */
export function win(a: number, b: number, extra?: CSSProperties): CSSProperties {
  return { "--a": a, "--b": b, ...extra } as CSSProperties;
}

/** A full-stage layer that fades in at progress `a` and out at `b`. */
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
    <div data-frame={`${a},${b}`} className={`fx fx-frame ${className ?? ""}`} style={win(a, b)}>
      {children}
    </div>
  );
}
