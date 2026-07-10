import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CustomCursor from './components/CustomCursor'
import ScrollProgress from './components/ScrollProgress'
import Hero from './sections/Hero'
import About from './sections/About'
import Skills from './sections/Skills'
import Projects from './sections/Projects'
import Research from './sections/Research'
import Journey from './sections/Journey'
import Contact from './sections/Contact'
import { startSmoothScroll, stopSmoothScroll } from './lib/smoothScroll'

// the full-page 3D stage — heavy, so it streams in after first paint
const CoreScene = lazy(() => import('./three/CoreScene'))

export default function App() {
  useEffect(() => {
    startSmoothScroll()
    return () => stopSmoothScroll()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <CustomCursor />
      <ScrollProgress />

      {/* fixed 3D layer behind everything */}
      <Suspense fallback={null}>
        <CoreScene />
      </Suspense>

      {/* soft edge vignette keeps text readable over the scene */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[5] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(5,5,16,0.55)_100%)]"
      />

      <Navbar />
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Research />
        <Journey />
        <Contact />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </MotionConfig>
  )
}
