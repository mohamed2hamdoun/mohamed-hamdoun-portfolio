import { motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import SectionHeading from '../components/SectionHeading'
import { BrainIcon, CodeIcon, FilmIcon } from '../components/Icons'

/** the identity "layers" the core opens into as this section scrolls in */
const layers = [
  { id: 'L-01', label: 'AI / Computer Science', detail: 'Intelligent systems, models, methodology', Icon: BrainIcon },
  { id: 'L-02', label: 'Research', detail: 'Healthcare AI, energy systems, climate data', Icon: BrainIcon },
  { id: 'L-03', label: 'Creative Technology', detail: 'Interactive 3D, motion, digital craft', Icon: CodeIcon },
  { id: 'L-04', label: 'Filmmaking', detail: 'Cinematic editing, storytelling, rhythm', Icon: FilmIcon },
  { id: 'L-05', label: 'Web Development', detail: 'React, Three.js, real-time experiences', Icon: CodeIcon },
]

export default function About() {
  return (
    <Section id="about" className="bg-grid">
      <SectionHeading
        eyebrow="About / Core Layers"
        title="One identity, five layers"
        description="Scroll and the core opens — each layer is a discipline that feeds the others."
      />

      <div className="grid gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div>
          <Reveal>
            <p className="text-lg leading-relaxed text-white/90 md:text-xl">
              <span className="font-semibold text-accent-soft">Mohamed Hamdoun</span> is an
              Artificial Intelligence undergraduate based in the UAE, focused on building
              intelligent systems, research-driven applications, and cinematic digital
              experiences.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-6 leading-relaxed text-ghost md:text-lg">
              His background combines AI, computer science, and research with years of video
              editing, filmmaking, and interactive web development — a rare loop where the
              engineering informs the storytelling and the storytelling sharpens the engineering.
            </p>
          </Reveal>
          <Reveal delay={0.22}>
            <p className="mt-6 leading-relaxed text-ghost md:text-lg">
              The result: systems that don't just compute —{' '}
              <span className="text-white">they communicate</span>.
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="card-surface mt-10 inline-flex items-center gap-4 rounded-xl px-5 py-4">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
              <p className="font-mono text-xs tracking-[0.2em] text-ghost uppercase">
                Core status / <span className="text-accent-soft">all layers active</span>
              </p>
            </div>
          </Reveal>
        </div>

        {/* floating glass identity layers */}
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-8 -z-10 rounded-full bg-accent/4 blur-[90px]"
          />
          <ul className="space-y-3.5">
            {layers.map(({ id, label, detail, Icon }, i) => (
              <motion.li
                key={id}
                initial={{ opacity: 0, x: 56, rotateY: -8 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: 0.09 * i, ease: [0.21, 0.47, 0.32, 0.98] }}
                className="group card-surface flex items-center gap-5 rounded-xl p-5 transition-all duration-500 hover:translate-x-2 hover:border-accent/40 hover:shadow-[0_0_36px_-8px_rgba(34,211,238,0.4)]"
                style={{ marginLeft: `${i * 10}px` }}
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-accent/70">{id}</span>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/8 text-accent transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_18px_rgba(34,211,238,0.4)]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base font-bold tracking-tight md:text-lg">{label}</p>
                  <p className="truncate text-xs text-ghost md:text-sm">{detail}</p>
                </div>
                <span
                  aria-hidden
                  className="ml-auto h-px w-8 shrink-0 bg-gradient-to-r from-accent/0 via-accent/60 to-accent/0 transition-all duration-500 group-hover:w-12"
                />
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
