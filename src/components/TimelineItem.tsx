import { motion } from 'framer-motion'
import type { TimelineEntry } from '../data/timelineData'

interface TimelineItemProps {
  entry: TimelineEntry
  order: number
}

/** One node on the journey timeline — alternates sides on desktop. */
export default function TimelineItem({ entry, order }: TimelineItemProps) {
  const left = order % 2 === 0

  return (
    <div
      className={`relative flex items-start gap-6 pb-14 last:pb-0 md:gap-0 ${
        left ? 'md:flex-row-reverse' : 'md:flex-row'
      }`}
    >
      {/* node dot — sits on the vertical line */}
      <div className="absolute top-1.5 left-[7px] z-10 md:left-1/2 md:-translate-x-1/2">
        <span
          className={`block h-3.5 w-3.5 rounded-full border-2 ${
            entry.future
              ? 'animate-pulse-glow border-violet bg-violet/40 shadow-[0_0_18px_rgba(139,92,246,0.8)]'
              : 'border-accent bg-void shadow-[0_0_14px_rgba(34,211,238,0.7)]'
          }`}
        />
      </div>

      {/* spacer for the opposite side on desktop */}
      <div className="hidden md:block md:w-1/2" />

      <motion.div
        initial={{ opacity: 0, x: left ? -36 : 36, y: 20 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, margin: '-70px' }}
        transition={{ duration: 0.75, ease: [0.21, 0.47, 0.32, 0.98] }}
        className={`ml-10 w-full md:ml-0 md:w-1/2 ${left ? 'md:pr-14 md:text-right' : 'md:pl-14'}`}
      >
        <p
          className={`mb-2 font-mono text-xs tracking-[0.28em] uppercase ${
            entry.future ? 'text-violet' : 'text-accent'
          }`}
        >
          {entry.phase}
        </p>
        <h3 className="font-display text-xl font-bold tracking-tight md:text-2xl">{entry.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-ghost md:text-base">{entry.description}</p>
      </motion.div>
    </div>
  )
}
