"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useReduceMotion } from "@/lib/motion-pref";
import type { Thread as ThreadEngine, ThreadShape } from "./engine";

/**
 * Mounts the thread behind every page while effects are on. Sections opt in
 * with `data-thread="<shape>"`; the one crossing the middle of the screen
 * wins. Anything with `data-thread-hover` takes over while hovered or focused.
 */
export function Thread() {
  const reduce = useReduceMotion();
  return reduce ? null : <ThreadCanvas />;
}

function ThreadCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const repick = useRef<() => void>(() => {});
  const pathname = usePathname();

  // A new page has new sections: look again once it has rendered.
  useEffect(() => {
    const id = window.setTimeout(() => repick.current(), 60);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    let thread: ThreadEngine | null = null;
    let raf = 0;
    let alive = true;
    let hover: ThreadShape | null = null;
    let section: ThreadShape = "spark";
    const start = performance.now();
    const apply = () => thread?.setShape(hover ?? section);

    const pick = () => {
      const mid = window.innerHeight / 2;
      let best: ThreadShape = "spark";
      for (const el of document.querySelectorAll<HTMLElement>("[data-thread]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) best = el.dataset.thread as ThreadShape;
      }
      if (best !== section) {
        section = best;
        apply();
      }
    };
    const over = (e: Event) => {
      const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-thread-hover]");
      hover = (el?.dataset.threadHover as ThreadShape | undefined) ?? null;
      apply();
    };
    const loop = () => {
      if (!thread) return;
      if (!document.hidden) thread.frame((performance.now() - start) / 1000);
      raf = requestAnimationFrame(loop);
    };
    const onResize = () => thread?.resize();

    (async () => {
      try {
        const [three, { createThread }] = await Promise.all([import("three"), import("./engine")]);
        if (!alive || !host.current) return;
        thread = createThread(three, host.current, window.matchMedia("(max-width: 700px)").matches);
        repick.current = pick;
        pick();
        apply();
        window.addEventListener("scroll", pick, { passive: true });
        window.addEventListener("resize", onResize);
        document.addEventListener("pointerover", over);
        document.addEventListener("focusin", over);
        raf = requestAnimationFrame(loop);
      } catch (error) {
        console.warn("The background thread needs WebGL; leaving it off.", error);
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", over);
      thread?.dispose();
    };
  }, []);

  return (
    <div ref={host} className="thread pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
  );
}
