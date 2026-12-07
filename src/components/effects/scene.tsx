"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { ThreadShape } from "./thread/engine";

/**
 * A pinned, scroll-driven scene. The section is `screens` viewports tall and
 * its stage sticks to the screen while you scroll through it. Progress (0..1,
 * eased) is written to `--p` on the section, so children animate in pure CSS
 * with the .fx-* helpers in globals.css (each takes a window via --a / --b).
 *
 * `threadSteps` switches the background thread's shape as progress passes
 * through equal steps (one per project, for example).
 */
export function Scene({
  id,
  labelledBy,
  screens,
  thread,
  threadSteps,
  className,
  children,
}: {
  id?: string;
  labelledBy?: string;
  screens: number;
  thread?: ThreadShape;
  threadSteps?: ThreadShape[];
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let smooth = -1;
    let visible = false;
    const target = () => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    };
    const tick = () => {
      raf = 0;
      const goal = target();
      smooth = smooth < 0 ? goal : smooth + (goal - smooth) * 0.12;
      el.style.setProperty("--p", smooth.toFixed(4));
      // Only the frame on screen takes clicks; faded ones sit on top of each other.
      for (const f of el.querySelectorAll<HTMLElement>("[data-frame]")) {
        const [a, b] = f.dataset.frame!.split(",").map(Number);
        f.style.pointerEvents = smooth >= a && smooth <= b ? "auto" : "none";
      }
      if (threadSteps?.length) {
        const step = Math.min(threadSteps.length - 1, Math.floor(smooth * threadSteps.length));
        if (el.dataset.thread !== threadSteps[step]) el.dataset.thread = threadSteps[step];
      }
      if (visible && Math.abs(goal - smooth) > 0.0005) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      kick();
    });
    io.observe(el);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    kick();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [threadSteps]);

  return (
    <section
      id={id}
      ref={ref}
      aria-labelledby={labelledBy}
      data-thread={thread ?? threadSteps?.[0]}
      className={`scene relative ${className ?? ""}`}
      style={{ height: `${screens * 100}svh`, "--p": 0 } as CSSProperties}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">{children}</div>
    </section>
  );
}
