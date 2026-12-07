import type { ReactNode } from "react";
import { ScrambleText } from "@/components/effects/scramble-text";
import { ChapterMark } from "./chapter-mark";

interface SectionHeadingProps {
  id: string;
  title: string;
  /** Two-digit section index, e.g. "01". Shown as the chapter number. */
  index?: string;
  /** Big headline under the chapter mark. Defaults to the title. */
  headline?: string;
  children?: ReactNode;
}

/** Chapter mark, a big film-caption headline and an optional short description. */
export function SectionHeading({ id, title, index, headline, children }: SectionHeadingProps) {
  return (
    <div className="mb-14 md:mb-20">
      {index ? <ChapterMark n={Number(index)} label={title} /> : null}
      <div className="reveal">
        <h2
          id={id}
          className="mt-5 text-[clamp(2.6rem,1.4rem+5vw,5.75rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance text-text"
        >
          <ScrambleText text={headline ?? title} />
        </h2>
        {children ? <div className="mt-6 max-w-[60ch] text-lg text-muted">{children}</div> : null}
      </div>
    </div>
  );
}
