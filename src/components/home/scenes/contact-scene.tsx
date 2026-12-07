import { Mail } from "lucide-react";
import { Scene } from "@/components/effects/scene";
import { Frame, win } from "@/components/effects/scene-fx";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/brand";
import { ButtonLink } from "@/components/ui/button-link";
import { ChapterMark } from "@/components/ui/chapter-mark";
import { CopyEmailButton } from "@/components/ui/copy-email-button";
import { siteConfig } from "@/config/site";
import { externalRel } from "@/lib/utils";

/** The finale: the headline lands, a beam of light drops to the email, HELLO glows underneath. */
export function ContactScene() {
  return (
    <Scene id="contact" labelledBy="contact-title" screens={2.6} thread="contact">
      <Frame a={-0.05} b={1.05} className="container-page flex flex-col justify-center">
        <div className="fx fx-rise" style={win(0, 0.12)}>
          <ChapterMark n={4} label="Contact" />
        </div>
        <h2
          id="contact-title"
          className="fx fx-zoom mt-6 text-[clamp(2.8rem,1.4rem+5vw,6rem)] leading-[0.92] font-semibold tracking-[-0.05em]"
          style={win(0, 0.45)}
        >
          Let&apos;s talk about <span className="holo-text">2027.</span>
        </h2>
        <p className="fx fx-rise mt-6 max-w-[48ch] text-lg text-muted" style={win(0.38, 0.5)}>
          I&apos;m looking for new-grad roles in software, data and AI engineering that start after
          I graduate in April 2027. Email is the fastest way to reach me.
        </p>

        <div className="relative mt-10 max-w-xl">
          <span
            aria-hidden="true"
            className="fx absolute -top-[22vh] left-[calc(100%+2.5rem)] hidden h-[30vh] w-px origin-top md:block"
            style={win(0.42, 0.6, {
              background: "var(--holo)",
              transform: "scaleY(var(--t))",
              boxShadow: "0 0 18px rgba(201,212,255,.6)",
            })}
          />
          <div className="fx fx-rise" style={win(0.55, 0.66)}>
            <a
              href={`mailto:${siteConfig.email}`}
              className="holo-edge group flex items-center gap-3 rounded-[var(--radius-panel)] bg-surface px-5 py-4 text-lg font-medium break-all text-text sm:text-2xl"
            >
              <Mail size={22} aria-hidden className="shrink-0" />
              {siteConfig.email}
            </a>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={`mailto:${siteConfig.email}`} variant="primary">
                Send an email
              </ButtonLink>
              <CopyEmailButton email={siteConfig.email} />
              <ButtonLink href={siteConfig.links.linkedin} external>
                <LinkedInIcon size={15} />
                LinkedIn
                <span className="sr-only">(opens in a new tab)</span>
              </ButtonLink>
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel={externalRel}
                className="inline-flex min-h-11 items-center gap-2 px-3 text-sm text-muted hover:text-text"
              >
                <GitHubIcon size={15} />
                GitHub
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </Frame>
    </Scene>
  );
}
