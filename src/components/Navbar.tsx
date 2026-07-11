import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { navLinks } from '../data/sections'
import { useSiteStore } from '../store/siteStore'

/** Fixed glass navbar — every link is a direct call into the site store, no scrolling involved. */
export default function Navbar() {
  const activeSection = useSiteStore((s) => s.activeSection)
  const openSection = useSiteStore((s) => s.openSection)
  const closeSection = useSiteStore((s) => s.closeSection)
  const [menuOpen, setMenuOpen] = useState(false)

  // Lock body scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  // Escape closes the mobile menu (the open section panel handles its own Escape)
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const goTo = (id: (typeof navLinks)[number]['id']) => () => {
    if (id) openSection(id)
    else closeSection()
    setMenuOpen(false)
  }

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.4, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-void/60 backdrop-blur-xl"
      >
        <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6 sm:px-10">
          <button
            onClick={goTo(null)}
            className="group flex items-center gap-2.5 font-display text-lg font-bold tracking-tight"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
            </span>
            <span>
              MH<span className="text-accent transition-colors group-hover:text-violet">.</span>
            </span>
          </button>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 md:flex">
            {navLinks.map(({ label, id }) => {
              const isActive = activeSection === id
              return (
                <li key={label}>
                  <button
                    onClick={goTo(id)}
                    className={`relative rounded-full px-4 py-2 text-sm transition-colors duration-300 ${
                      isActive ? 'text-white' : 'text-ghost hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full border border-accent/30 bg-accent/10"
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                    <span className="relative">{label}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
          >
            <span
              className={`h-px w-6 bg-white transition-all duration-300 ${menuOpen ? 'translate-y-[3.5px] rotate-45' : ''}`}
            />
            <span
              className={`h-px w-6 bg-white transition-all duration-300 ${menuOpen ? '-translate-y-[3.5px] -rotate-45' : ''}`}
            />
          </button>
        </nav>
      </motion.header>

      {/* Mobile fullscreen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-void/95 backdrop-blur-2xl md:hidden"
          >
            {navLinks.map(({ label, id }, i) => (
              <motion.button
                key={label}
                onClick={goTo(id)}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ delay: 0.06 * i, duration: 0.4, ease: [0.21, 0.47, 0.32, 0.98] }}
                className={`font-display text-3xl font-semibold tracking-tight ${
                  activeSection === id ? 'text-accent' : 'text-white'
                }`}
              >
                {label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
