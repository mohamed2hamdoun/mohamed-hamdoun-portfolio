import { motion } from 'framer-motion'
import Button from '../components/Button'
import SplitReveal from '../components/SplitReveal'
import { ArrowIcon } from '../components/Icons'
import { site } from '../data/siteConfig'
import { useSiteStore } from '../store/siteStore'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
}

const item = {
  hidden: { opacity: 0, y: 40 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.21, 0.47, 0.32, 0.98] as const },
  },
}

/**
 * The idle "Home" state — the Identity Core (rendered by the fixed
 * CoreScene behind everything) sits centered/right, and this is pure DOM
 * copy overlaid on top. There's no scrolling; every CTA opens a section
 * panel directly via the site store.
 */
export default function Hero() {
  const [firstName, lastName] = site.name.split(' ')
  const openSection = useSiteStore((s) => s.openSection)

  return (
    <section className="relative flex h-screen items-center overflow-hidden">
      {/* readability shade behind the copy only — keeps the core bright */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-full max-w-3xl bg-gradient-to-r from-void/70 via-void/30 to-transparent" />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="pointer-events-none relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10 lg:px-16"
      >
        <motion.p
          variants={item}
          className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.35em] text-accent uppercase"
        >
          <span className="inline-block h-px w-10 bg-accent/70" aria-hidden />
          Identity Core / online — Based in the UAE
        </motion.p>

        {/* GSAP owns this reveal directly (word-mask slide), so it's a plain
            h1 rather than a motion.h1 — avoids double-animating opacity */}
        <h1 className="font-display text-6xl leading-[0.95] font-bold tracking-tighter sm:text-7xl md:text-8xl lg:text-9xl">
          <SplitReveal text={firstName} delay={0.4} onScroll={false} />
          <br />
          <SplitReveal text={lastName} gradient delay={0.55} onScroll={false} />
        </h1>

        <motion.h2
          variants={item}
          className="mt-8 font-display text-lg font-medium tracking-tight text-white/90 sm:text-xl md:text-2xl"
        >
          {site.role}
        </motion.h2>

        <motion.p variants={item} className="mt-4 max-w-xl text-base leading-relaxed text-ghost md:text-lg">
          {site.tagline}
        </motion.p>

        <motion.div variants={item} className="pointer-events-auto mt-10 flex flex-wrap items-center gap-4">
          <Button onClick={() => openSection('projects')}>
            Explore Work <ArrowIcon />
          </Button>
          <Button onClick={() => openSection('contact')} variant="ghost">
            Contact Me
          </Button>
        </motion.div>

        <motion.p variants={item} className="mt-12 font-mono text-[11px] tracking-[0.25em] text-ghost/50 uppercase">
          Drag the core to spin it · click a face to open a section
        </motion.p>
      </motion.div>
    </section>
  )
}
