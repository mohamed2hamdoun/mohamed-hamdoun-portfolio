import { motion } from 'framer-motion'
import type { Project } from '../data/projectsData'
import TiltCard from './TiltCard'
import { ArrowIcon } from './Icons'

/* wireframe "hologram" visuals — one per project, pops forward on hover */
function Hologram({ id, className }: { id: string; className?: string }) {
  const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1 } as const
  switch (id) {
    case 'ai-healthcare':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden>
          <path {...stroke} d="M40 12v56M12 40h56" opacity="0.5" />
          <rect {...stroke} x="28" y="28" width="24" height="24" rx="4" />
          <rect {...stroke} x="20" y="20" width="40" height="40" rx="8" opacity="0.45" />
          <circle {...stroke} cx="40" cy="40" r="34" opacity="0.25" />
        </svg>
      )
    case 'energy-climate':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden>
          <path {...stroke} d="M44 8 24 44h14l-4 28 22-40H42l2-24z" />
          <circle {...stroke} cx="40" cy="40" r="30" opacity="0.35" />
          <circle {...stroke} cx="40" cy="40" r="37" opacity="0.15" strokeDasharray="3 5" />
        </svg>
      )
    case 'agentic-os':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden>
          <rect {...stroke} x="26" y="26" width="28" height="28" rx="3" />
          <path {...stroke} d="M33 26v-12M40 26v-12M47 26v-12M33 54v12M40 54v12M47 54v12M26 33h-12M26 40h-12M26 47h-12M54 33h12M54 40h12M54 47h12" opacity="0.6" />
          <circle {...stroke} cx="40" cy="40" r="7" />
        </svg>
      )
    case '3d-portfolio':
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden>
          <path {...stroke} d="M40 10 68 26v28L40 70 12 54V26z" />
          <path {...stroke} d="M40 10v28m0 0L12 26m28 12 28-12M40 70V38" opacity="0.55" />
          <circle {...stroke} cx="40" cy="40" r="36" opacity="0.15" strokeDasharray="2 6" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden>
          <rect {...stroke} x="14" y="22" width="52" height="36" rx="4" />
          <path {...stroke} d="M14 30h52M22 22v36M58 22v36" opacity="0.5" />
          <path d="M36 36c0-1.6 1.7-2.5 3-1.7l10 5.7c1.4.8 1.4 2.7 0 3.5l-10 5.7c-1.3.8-3-.1-3-1.7V36Z" fill="currentColor" opacity="0.8" />
        </svg>
      )
  }
}

interface ProjectCardProps {
  project: Project
  order: number
}

export default function ProjectCard({ project, order }: ProjectCardProps) {
  const accent = project.accent === 'cyan' ? 'text-accent' : 'text-violet'
  const glow =
    project.accent === 'cyan'
      ? 'group-hover:shadow-[0_20px_70px_-24px_rgba(34,211,238,0.4)]'
      : 'group-hover:shadow-[0_20px_70px_-24px_rgba(139,92,246,0.45)]'

  return (
    <motion.article
      data-cursor="view"
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, delay: 0.08 * (order % 3), ease: [0.21, 0.47, 0.32, 0.98] }}
      className={`group h-full ${project.featured ? 'md:col-span-2' : ''}`}
    >
      <TiltCard
        tilt={4}
        className={`card-surface relative flex h-full flex-col justify-between rounded-2xl p-7 transition-shadow duration-500 md:p-9 ${glow} ${
          project.featured ? 'glow-border' : 'glow-border-hover'
        }`}
      >
        {/* HUD corner brackets */}
        <span aria-hidden className="absolute top-3 left-3 h-3 w-3 border-t border-l border-white/15 transition-colors duration-500 group-hover:border-accent/60" />
        <span aria-hidden className="absolute top-3 right-3 h-3 w-3 border-t border-r border-white/15 transition-colors duration-500 group-hover:border-accent/60" />
        <span aria-hidden className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/15 transition-colors duration-500 group-hover:border-accent/60" />
        <span aria-hidden className="absolute right-3 bottom-3 h-3 w-3 border-b border-r border-white/15 transition-colors duration-500 group-hover:border-accent/60" />

        {/* oversized ghost index */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-3 right-6 font-display text-[5.5rem] leading-none font-bold text-white/4 transition-colors duration-500 select-none group-hover:text-white/8"
        >
          {project.index}
        </span>

        {/* pop-out hologram */}
        <div
          aria-hidden
          className={`pointer-events-none absolute right-8 bottom-8 hidden h-24 w-24 opacity-20 transition-all duration-700 ease-out select-none group-hover:-translate-y-3 group-hover:scale-125 group-hover:opacity-80 group-hover:drop-shadow-[0_0_14px_currentColor] sm:block ${accent} ${
            project.featured ? 'h-32 w-32' : ''
          }`}
          style={{ transform: 'translateZ(40px)' }}
        >
          <Hologram id={project.id} className="h-full w-full animate-drift" />
        </div>

        <div className="relative">
          <p className={`mb-3 flex items-center gap-2.5 font-mono text-xs tracking-[0.25em] uppercase ${accent}`}>
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
            {project.featured ? 'Featured / ' : ''}Module {project.index}
          </p>
          <h3 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
            {project.title}
          </h3>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ghost md:text-base">
            {project.description}
          </p>
        </div>

        <div className="relative mt-8">
          <ul className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-line bg-white/2 px-3 py-1 font-mono text-[11px] tracking-wide text-ghost transition-colors duration-300 group-hover:border-accent/25"
              >
                {tag}
              </li>
            ))}
          </ul>

          <a
            href={project.link}
            className={`mt-7 inline-flex items-center gap-2 font-display text-sm font-semibold tracking-wide ${accent}`}
          >
            View Details
            <span className="transition-transform duration-300 group-hover:translate-x-1.5">
              <ArrowIcon />
            </span>
          </a>
        </div>
      </TiltCard>
    </motion.article>
  )
}
