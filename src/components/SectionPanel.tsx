import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { SECTIONS } from '../data/sections'
import { useSiteStore } from '../store/siteStore'
import { PanelScrollContext } from '../store/panelScrollContext'
import About from '../sections/About'
import Skills from '../sections/Skills'
import Projects from '../sections/Projects'
import Research from '../sections/Research'
import Journey from '../sections/Journey'
import Contact from '../sections/Contact'

const CONTENT: Record<string, React.ComponentType> = {
  about: About,
  skills: Skills,
  projects: Projects,
  research: Research,
  journey: Journey,
  contact: Contact,
}

/**
 * Full-screen frosted-glass overlay showing whichever section is open.
 * The Identity Core shrinks and glows softly through the backdrop-blur
 * behind it — content in the foreground, reactor dimly visible behind.
 */
export default function SectionPanel() {
  const activeSection = useSiteStore((s) => s.activeSection)
  const closeSection = useSiteStore((s) => s.closeSection)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!activeSection) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSection()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeSection, closeSection])

  const meta = SECTIONS.find((s) => s.id === activeSection)
  const Content = activeSection ? CONTENT[activeSection] : null

  return (
    <AnimatePresence>
      {activeSection && Content && (
        <motion.div
          key={activeSection}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-30 bg-void/55 backdrop-blur-2xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="absolute inset-0 top-18"
          >
            <div ref={scrollRef} className="relative h-full overflow-y-auto overscroll-contain">
              <PanelScrollContext.Provider value={scrollRef}>
                <Content />
              </PanelScrollContext.Provider>
            </div>
          </motion.div>

          {/* close affordance */}
          <button
            onClick={closeSection}
            aria-label="Close section"
            className="group fixed top-[4.75rem] right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-void/70 backdrop-blur-xl transition-colors hover:border-accent/50 sm:right-10"
            style={{ color: meta?.accent }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
