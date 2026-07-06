import Section from '../components/Section'
import SectionHeading from '../components/SectionHeading'
import SkillCard from '../components/SkillCard'
import { skillCategories } from '../data/skillsData'

/**
 * Skill modules rendered as connected nodes — an SVG "neural bus" links the
 * three modules like components wired into the Identity Core.
 */
export default function Skills() {
  return (
    <Section id="skills">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-125 w-125 -translate-x-1/2 rounded-full bg-accent/5 blur-[140px]"
      />

      <SectionHeading
        eyebrow="Skills / Modules"
        title="Three modules, one machine"
        description="Every build routes through all three — engineering to think it, web craft to ship it, cinema to make it land."
      />

      <div className="relative">
        {/* connection bus between the modules (desktop only) */}
        <svg
          aria-hidden
          className="pointer-events-none absolute -top-10 right-0 left-0 hidden h-10 w-full lg:block"
          viewBox="0 0 1000 40"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M167 40 V24 Q167 12 179 12 H488 Q500 12 500 24 V40 M500 24 Q500 12 512 12 H821 Q833 12 833 24 V40"
            stroke="url(#bus-gradient)"
            strokeWidth="1"
            className="animate-dash"
          />
          <circle cx="500" cy="12" r="3" fill="#22d3ee" className="animate-pulse-glow" />
          <defs>
            <linearGradient id="bus-gradient" x1="0" x2="1000" y1="0" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#22d3ee" stopOpacity="0.1" />
              <stop offset="0.5" stopColor="#22d3ee" stopOpacity="0.7" />
              <stop offset="1" stopColor="#8b5cf6" stopOpacity="0.1" />
            </linearGradient>
          </defs>
        </svg>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category, i) => (
            <SkillCard key={category.id} category={category} order={i} />
          ))}
        </div>
      </div>
    </Section>
  )
}
