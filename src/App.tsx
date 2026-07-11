import { MotionConfig } from 'framer-motion'
import { lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'
import SectionPanel from './components/SectionPanel'
import Hero from './sections/Hero'
import { useSiteStore } from './store/siteStore'

// the full-page 3D stage — heavy, so it streams in after first paint
const CoreScene = lazy(() => import('./three/CoreScene'))

export default function App() {
  const activeSection = useSiteStore((s) => s.activeSection)

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />

      {/* fixed 3D layer behind everything — the Identity Core IS the navigation */}
      <Suspense fallback={null}>
        <CoreScene />
      </Suspense>

      {/* soft edge vignette keeps text readable over the scene */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(5,5,16,0.55)_100%)]"
      />

      <Navbar />

      {/* idle "Home" state — hidden from interaction (not the DOM) while a section is open,
          since the panel already covers it visually at a higher z-index */}
      <div aria-hidden={activeSection !== null} className={activeSection ? 'pointer-events-none' : ''}>
        <Hero />
      </div>

      <SectionPanel />
      <Footer />
    </MotionConfig>
  )
}
