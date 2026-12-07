import { ArrowUpRight } from "lucide-react";
import { Scene } from "@/components/effects/scene";
import { Frame, Line, rise } from "@/components/effects/scene-fx";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/brand";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { siteConfig } from "@/config/site";
import { externalRel } from "@/lib/utils";

/** The finale: the headline, then the email as the biggest thing on the page. */
export function ContactScene() {
  return (
    <Scene id="contact" labelledBy="contact-title" screens={2.2} steps={2} thread="contact">
      <Frame a={0} b={1} className="container-page flex flex-col justify-center">
        <div {...rise(0)}>
          <ChapterMark n={4} label="Contact" />
        </div>
        <h2 id="contact-title" className="display mt-8">
          <Line at={0}>Let&apos;s talk</Line>
          <Line at={0} delay={1}>
            about <span className="holo-text">2027.</span>
          </Line>
        </h2>
        <p {...rise(0, 3)} className={`${rise(0).className} mt-8 max-w-[48ch] text-lg text-muted`}>
          I&apos;m looking for new-grad roles in software, data and AI engineering that start after
          I graduate in April 2027. Email is the fastest way to reach me.
        </p>

        <div className="mt-14">
          <a href={`mailto:${siteConfig.email}`} className="group inline-block">
            <Line at={1} className="title break-all">
              {siteConfig.email}
            </Line>
            <span
              aria-hidden="true"
              className="rule at-1 mt-3 block h-px"
              style={{ background: "var(--holo)" }}
            />
          </a>
          <div
            {...rise(1, 3)}
            className={`${rise(1).className} mt-8 flex flex-wrap items-center gap-3`}
          >
            <a
              href={`mailto:${siteConfig.email}`}
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-text px-6 text-sm font-medium text-bg"
            >
              Send an email
              <ArrowUpRight size={15} aria-hidden />
            </a>
            <CopyEmailButton email={siteConfig.email} />
            <a
              href={siteConfig.links.linkedin}
              target="_blank"
              rel={externalRel}
              className="inline-flex min-h-12 items-center gap-2 px-3 text-sm text-muted hover:text-text"
            >
              <LinkedInIcon size={15} />
              LinkedIn
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel={externalRel}
              className="inline-flex min-h-12 items-center gap-2 px-3 text-sm text-muted hover:text-text"
            >
              <GitHubIcon size={15} />
              GitHub
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </Frame>
    </Scene>
  );
}
