"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ThreadShape } from "./thread/engine";

/**
 * A pinned scene. The section is `screens` viewports tall and its stage sticks
 * while you scroll through it. Scroll only decides which step is current; the
 * motion itself is timed CSS (globals.css, "Scenes"), so every reveal plays on
 * the same easing curve instead of jittering with the scroll wheel.
 *
 * - The section gets `on-0 … on-N` for every step reached, so `.at-N` elements
 *   reveal once their step arrives.
 * - Children with `data-frame="a,b"` are live for steps a..b and fade out after.
 * - `threadSteps` (one per step) switches the background thread's shape.
 */
export function Scene({
  id,
  labelledBy,
  screens,
  steps,
  thread,
  threadSteps,
  children,
}: {
  id?: string;
  labelledBy?: string;
  screens: number;
  steps: number;
  thread?: ThreadShape;
  threadSteps?: ThreadShape[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let current = -1;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(0.9999, Math.max(0, -r.top / span)) : 0;
      const step = Math.floor(p * steps);
      if (step === current) return;
      current = step;
      for (let k = 0; k < steps; k++) el.classList.toggle(`on-${k}`, k <= step);
      for (const f of el.querySelectorAll<HTMLElement>("[data-frame]")) {
        const [a, b] = f.dataset.frame!.split(",").map(Number);
        const live = step >= a && step <= b;
        f.classList.toggle("is-live", live);
        f.classList.toggle("is-past", step > b);
        f.toggleAttribute("inert", !live);
      }
      if (threadSteps?.length)
        el.dataset.thread = threadSteps[Math.min(threadSteps.length - 1, step)];
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    apply();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [steps, threadSteps]);

  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={labelledBy}
      data-thread={thread ?? threadSteps?.[0]}
      className="scene relative"
      style={{ height: `${screens * 100}svh` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">{children}</div>
    </section>
  );
}
