import { motion } from 'framer-motion'
import Reveal from '../components/Reveal'
import Section from '../components/Section'
import SectionHeading from '../components/SectionHeading'
import { researchAreas } from '../data/researchData'

export default function Research() {
  return (
    <Section id="research">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/4 right-0 -z-10 h-100 w-100 rounded-full bg-violet/6 blur-[130px]"
      />

      <SectionHeading
        eyebrow="Research / Interface"
        title="Questions worth years"
        description="My research direction sits where machine learning meets real-world systems — health, energy, and climate — backed by disciplined academic writing."
      />

      <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        {/* research area cards with scan-sweep hover */}
        <ol className="space-y-3.5">
          {researchAreas.map((area, i) => (
            <Reveal key={area.id} delay={0.05 * i}>
              <li className="group scan-sweep card-surface relative overflow-hidden rounded-xl p-6 transition-all duration-500 hover:border-accent/30 md:p-7">
                <div className="flex items-baseline gap-6">
                  <span className="font-mono text-sm text-accent/70 transition-colors duration-300 group-hover:text-accent">
                    {area.index}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5 md:text-2xl">
                      {area.title}
                    </h3>
                    <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ghost md:text-base">
                      {area.description}
                    </p>
                  </div>
                  <span
                    aria-hidden
                    className="ml-auto hidden font-mono text-[9px] tracking-[0.25em] text-ghost/40 uppercase transition-colors duration-500 group-hover:text-accent/70 sm:block"
                  >
                    Active
                  </span>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>

        {/* glowing telemetry panel */}
        <Reveal delay={0.2} className="lg:sticky lg:top-28 lg:self-start">
          <div className="glow-border card-surface relative overflow-hidden rounded-2xl p-8">
            {/* scanning line */}
            <span
              aria-hidden
              className="animate-scan absolute left-0 h-px w-full bg-gradient-to-r from-transparent via-accent to-transparent"
            />
            {/* drifting data particles */}
            <span aria-hidden className="animate-drift absolute top-10 right-8 h-1 w-1 rounded-full bg-accent/70" />
            <span aria-hidden className="animate-drift absolute top-24 right-16 h-0.5 w-0.5 rounded-full bg-violet/80 [animation-delay:1.2s]" />
            <span aria-hidden className="animate-drift absolute right-6 bottom-24 h-1 w-1 rounded-full bg-accent/50 [animation-delay:2.4s]" />

            <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
              Research signal
            </p>
            <p className="mt-4 font-display text-2xl leading-snug font-bold tracking-tight">
              Rigor first.
              <br />
              <span className="text-gradient">Impact always.</span>
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ghost">
              From literature review to methodology to writing that survives peer scrutiny — the
              goal is research that leaves the page and changes systems.
            </p>

            {/* animated signal graph */}
            <div className="relative mt-8" aria-hidden>
              <svg viewBox="0 0 260 80" fill="none" className="w-full">
                <g stroke="rgba(122,134,205,0.14)" strokeWidth="1">
                  <path d="M0 20h260M0 40h260M0 60h260" />
                </g>
                <motion.path
                  d="M0 62 C20 60 28 44 44 46 S70 64 86 58 108 28 124 30 146 50 162 44 184 14 200 18 232 34 260 24"
                  stroke="#22d3ee"
                  strokeWidth="1.6"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 2.2, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M0 70 C24 68 36 58 52 60 S82 70 98 66 122 46 138 48 164 60 180 54 208 38 224 40 248 46 260 42"
                  stroke="#8b5cf6"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 2.2, delay: 0.4, ease: 'easeInOut' }}
                />
              </svg>
              <p className="mt-3 font-mono text-[10px] tracking-[0.25em] text-ghost/60 uppercase">
                Curiosity index — always rising
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
