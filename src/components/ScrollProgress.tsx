import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { ScrollTrigger } from '../lib/smoothScroll'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * A thin scroll-progress bar pinned under the navbar. Unlike SplitReveal's
 * one-shot text reveals, this genuinely needs continuous scroll-position
 * tracking — exactly what ScrollTrigger's `scrub` is built for.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    if (!barRef.current) return
    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        gsap.set(barRef.current, { scaleX: self.progress })
      },
    })
    return () => trigger.kill()
  }, [])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-px bg-white/5">
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-accent via-accent-soft to-violet"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
