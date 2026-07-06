import Reveal from '../components/Reveal'
import Section from '../components/Section'
import Button from '../components/Button'
import { GitHubIcon, LinkedInIcon, MailIcon, YouTubeIcon } from '../components/Icons'
import { site } from '../data/siteConfig'

export default function Contact() {
  return (
    <Section id="contact" className="overflow-hidden">
      {/* ambient glow behind the CTA */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-125 w-[52rem] max-w-full -translate-x-1/2 rounded-full bg-gradient-to-tr from-accent/8 to-violet/8 blur-[120px]"
      />

      <div className="mx-auto max-w-3xl text-center">
        <Reveal>
          <p className="mb-5 flex items-center justify-center gap-3 font-mono text-xs tracking-[0.3em] text-accent uppercase">
            <span className="inline-block h-px w-8 bg-accent/60" aria-hidden />
            Contact
            <span className="inline-block h-px w-8 bg-accent/60" aria-hidden />
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
            Let's build something <span className="text-gradient">meaningful</span>
          </h2>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-ghost md:text-lg">
            I'm open to research opportunities, collaborations, internships, creative projects,
            and AI / web development work. If you're building something ambitious, I'd love to
            hear about it.
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            {/* PLACEHOLDER LINKS — edit src/data/siteConfig.ts */}
            <Button href={`mailto:${site.email}`}>
              <MailIcon /> Email Me
            </Button>
            <Button href={site.linkedin} variant="ghost" external>
              <LinkedInIcon /> LinkedIn
            </Button>
            <Button href={site.github} variant="ghost" external>
              <GitHubIcon /> GitHub
            </Button>
            <Button href={site.youtube} variant="ghost" external>
              <YouTubeIcon /> YouTube
            </Button>
          </div>
        </Reveal>

        <Reveal delay={0.4}>
          <p className="mt-10 font-mono text-xs tracking-wide text-ghost/60">
            {site.email} · {site.location}
          </p>
          <p className="mt-3 font-mono text-[10px] tracking-[0.25em] text-ghost/40 uppercase">
            // the core is listening — click it before you go
          </p>
        </Reveal>
      </div>
    </Section>
  )
}
