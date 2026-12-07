"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { useReduceMotion } from "@/lib/motion-pref";

/** Pinned scenes need room: a laptop-sized screen or bigger. Phones get the regular sections. */
const ROOMY = "(min-width: 900px) and (min-height: 650px)";

function subscribe(callback: () => void) {
  const mq = window.matchMedia(ROOMY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

/**
 * Picks the pinned, scroll-driven version of a section while effects are on
 * and the screen is big enough, and the regular section otherwise (also what
 * the server sends).
 */
export function Cinematic({ scene, fallback }: { scene: ReactNode; fallback: ReactNode }) {
  const reduce = useReduceMotion();
  const roomy = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(ROOMY).matches,
    () => false,
  );
  return <>{reduce || !roomy ? fallback : scene}</>;
}
