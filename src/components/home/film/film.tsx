"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useReduceMotion } from "@/lib/motion-pref";
import { RAY_COLORS, type Film as FilmEngine } from "./engine";

export interface FilmRay {
  label: string;
  href: string;
}

/** One caption per tenth of the film. Short, and only things that are true. */
const CAPTIONS: [kicker: string, title: string, body: string][] = [
  [
    "Hello",
    "I'm Arnav.",
    "Software, data and AI engineering. Scroll: one thing leads to the next.",
  ],
  [
    "Where it starts",
    "Every project starts as a spark.",
    "A messy problem, a question, a bit of data.",
  ],
  ["Then", "It takes shape.", "Prototypes, rough edges, a lot of testing."],
  ["Engineering", "It gets taken apart,", "to see what each part is really doing,"],
  ["Engineering", "and put back together.", "Smaller, faster, more reliable."],
  ["Project 1", "Interview Mirror", "An AI interviewer that runs entirely in your browser."],
  [
    "Inside it",
    "Five systems, no server.",
    "Speech, a local language model and face tracking, on your own GPU.",
  ],
  ["And then", "One beam of work", "goes through everything I learn."],
  ["Through the lens", "It splits.", "Software, data, AI and infrastructure."],
  ["What's next", "Each colour is a project.", "Pick one, or say hello. Graduating April 2027."],
];

/**
 * The homepage opening. With effects on and WebGL available it is a
 * scroll-driven film (see engine.ts); otherwise the regular hero (`fallback`)
 * renders, which is also what the server sends.
 */
export function Film({
  name,
  rays,
  fallback,
}: {
  name: string;
  rays: FilmRay[];
  fallback: ReactNode;
}) {
  const reduce = useReduceMotion();
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  if (reduce || failed) return <>{fallback}</>;
  return <FilmStage name={name} rays={rays} onFail={onFail} />;
}

function FilmStage({ name, rays, onFail }: { name: string; rays: FilmRay[]; onFail: () => void }) {
  const section = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let film: FilmEngine | null = null;
    let raf = 0;
    let visible = true;
    let smooth = 0;
    let last = -1;
    let alive = true;
    const start = performance.now();

    const progress = () => {
      const el = section.current;
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    };
    const loop = () => {
      raf = 0;
      if (!film || !visible) return;
      smooth += (progress() - smooth) * 0.09;
      film.setProgress(smooth);
      film.frame((performance.now() - start) / 1000);
      const c = Math.min(CAPTIONS.length - 1, Math.floor(smooth * CAPTIONS.length * 0.999));
      if (c !== last) {
        last = c;
        setChapter(c);
      }
      if (rail.current) rail.current.style.transform = `scaleY(${smooth})`;
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    const onResize = () => film?.resize();

    (async () => {
      try {
        const [three, rounded, { createFilm }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
          import("./engine"),
        ]);
        if (!alive || !host.current || !labels.current || !flash.current) return;
        film = createFilm({
          three,
          RoundedBoxGeometry: rounded.RoundedBoxGeometry,
          host: host.current,
          labels: labels.current,
          flash: flash.current,
          screenshot: "/projects/interview-mirror/question.webp",
          name: name.split(" ")[0] ?? name,
          small: window.matchMedia("(max-width: 700px)").matches,
        });
        setReady(true);
        if (section.current) io.observe(section.current);
        window.addEventListener("resize", onResize);
        raf = requestAnimationFrame(loop);
      } catch (error) {
        console.warn("The opening film needs WebGL; showing the regular hero.", error);
        if (alive) onFail();
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      film?.dispose();
    };
  }, [name, onFail]);

  const [kicker, title, body] = CAPTIONS[chapter];
  const final = chapter === CAPTIONS.length - 1;

  return (
    <section
      id="top"
      ref={section}
      aria-labelledby="film-title"
      data-thread="hidden"
      className="film relative"
      style={{ height: "900svh" }}
    >
      <h1 id="film-title" className="sr-only">
        {name}, software, data and AI engineering
      </h1>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#08090a] text-[#f1f1f2]">
        <div ref={host} className="absolute inset-0" aria-hidden="true" />
        <div
          ref={labels}
          className="film-labels pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
        <div
          ref={flash}
          className="film-flash pointer-events-none absolute inset-0 opacity-0"
          aria-hidden="true"
        />

        <div
          className="film-caption container-page absolute inset-x-0 bottom-[max(7svh,28px)] transition-opacity duration-500"
          style={{ opacity: ready ? 1 : 0 }}
        >
          <div key={chapter} className="film-caption-in max-w-[34rem]">
            <p className="text-sm text-[#a9adb8]">{kicker}</p>
            <p className="mt-2 text-[clamp(2.2rem,6vw,4.5rem)] leading-[1] font-semibold tracking-[-0.035em] text-balance">
              {title}
            </p>
            <p className="mt-3 text-base text-[#d6d8de] md:text-lg">{body}</p>
          </div>
          {final ? (
            <nav aria-label="Projects" className="film-caption-in mt-6">
              <ul className="flex flex-wrap gap-2">
                {rays.map((ray, i) => (
                  <li key={ray.href}>
                    <Link
                      href={ray.href}
                      className="film-ray inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium backdrop-blur-md transition-colors hover:bg-white/12"
                      style={{ "--ray": RAY_COLORS[i % RAY_COLORS.length] } as CSSProperties}
                    >
                      <span
                        className="size-2.5 rounded-full"
                        style={{ background: "var(--ray)", boxShadow: "0 0 12px var(--ray)" }}
                      />
                      {ray.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>

        <a
          href="#about"
          className="absolute top-20 right-4 z-10 inline-flex min-h-11 items-center rounded-full border border-white/15 bg-black/30 px-4 text-sm text-[#d6d8de] backdrop-blur-md hover:text-white focus-visible:outline-2 focus-visible:outline-[#7fe7ff] md:right-5"
        >
          Skip intro
        </a>
        <span
          className="absolute top-1/2 right-6 hidden h-44 w-[3px] -translate-y-1/2 rounded bg-white/12 md:block"
          aria-hidden="true"
        >
          <span
            ref={rail}
            className="block h-full w-full origin-top scale-y-0 rounded"
            style={{ background: "var(--holo)" }}
          />
        </span>
        {chapter === 0 ? (
          <p
            className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-[#8a8f9c]"
            aria-hidden="true"
          >
            Scroll to play
          </p>
        ) : null}
      </div>
    </section>
  );
}
