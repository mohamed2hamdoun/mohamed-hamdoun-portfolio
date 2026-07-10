import { motion } from 'framer-motion'
import type { SkillCategory } from '../data/skillsData'
import TiltCard from './TiltCard'
import { BrainIcon, CodeIcon, FilmIcon } from './Icons'

const icons = {
  brain: BrainIcon,
  code: CodeIcon,
  film: FilmIcon,
}

interface SkillCardProps {
  category: SkillCategory
  order: number
}

/** A skill "module": docked component with port light, orbit dot and chip array. */
export default function SkillCard({ category, order }: SkillCardProps) {
  const Icon = icons[category.icon]

  return (
    <motion.div
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, delay: 0.12 * order, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="group relative h-full"
    >
      {/* port light where the module docks into the bus */}
      <span
        aria-hidden
        className="absolute -top-1.5 left-1/2 hidden h-3 w-3 -translate-x-1/2 rounded-full border border-accent/60 bg-accent/25 shadow-[0_0_12px_rgba(34,211,238,0.7)] lg:block"
      />

      <TiltCard className="card-surface glow-border-hover flex h-full flex-col rounded-2xl p-7 transition-shadow duration-500 group-hover:shadow-[0_18px_60px_-24px_rgba(34,211,238,0.35)] md:p-8">
        <div className="mb-6 flex items-start justify-between">
          <div className="inline-flex h-13 w-13 items-center justify-center rounded-xl border border-accent/25 bg-accent/8 text-accent transition-all duration-500 group-hover:scale-110 group-hover:bg-accent/15 group-hover:shadow-[0_0_24px_rgba(34,211,238,0.35)]">
            <Icon />
          </div>

          {/* orbiting satellite decoration */}
          <div aria-hidden className="relative mt-1 mr-1 h-9 w-9">
            <span className="absolute inset-0 rounded-full border border-line" />
            <span className="animate-orbit absolute inset-0">
              <span className="absolute -top-0.75 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
            </span>
            <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] text-ghost/60">
              0{order + 1}
            </span>
          </div>
        </div>

        <p className="mb-1 font-mono text-[10px] tracking-[0.3em] text-accent/70 uppercase">
          Module 0{order + 1} / docked
        </p>
        <h3 className="font-display text-xl font-bold tracking-tight md:text-2xl">{category.label}</h3>
        <p className="mt-2 mb-7 text-sm leading-relaxed text-ghost">{category.blurb}</p>

        <ul className="mt-auto flex flex-wrap gap-2">
          {category.skills.map((skill, i) => (
            <motion.li
              key={skill}
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 + 0.05 * i, duration: 0.4 }}
              className="cursor-default rounded-full border border-line bg-white/2 px-3.5 py-1.5 font-mono text-xs text-ghost transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent-soft hover:shadow-[0_0_16px_rgba(34,211,238,0.25)]"
            >
              {skill}
            </motion.li>
          ))}
        </ul>
      </TiltCard>
    </motion.div>
  )
}
