"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

/**
 * Adds `on-0` to its element the first time it scrolls into view, which plays
 * any `.at-0` reveals inside (Line, rise, wipe: see scene-fx.tsx). Outside the
 * pinned scenes this is how the rest of the site animates in.
 */
export function InView({
  as: Tag = "div",
  className,
  children,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  id?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          el.classList.add("on-0");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`inview ${className ?? ""}`} {...rest}>
      {children}
    </Tag>
  );
}
