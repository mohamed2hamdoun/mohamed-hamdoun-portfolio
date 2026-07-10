import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null
let started = false

/**
 * Boots Lenis smooth scrolling and syncs it to GSAP's ticker so every
 * ScrollTrigger-driven animation (and the Identity Core's own
 * window.scrollY sampling) rides the same buttery-smoothed scroll value.
 * Safe to call once; subsequent calls are no-ops. Respects reduced-motion —
 * leaves native (instant) scrolling in place instead of starting Lenis.
 */
export function startSmoothScroll(): Lenis | null {
  if (lenis || started) return lenis
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    touchMultiplier: 1.4,
  })

  lenis.on('scroll', ScrollTrigger.update)

  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000)
  })
  gsap.ticker.lagSmoothing(0)

  started = true
  return lenis
}

export function stopSmoothScroll() {
  if (!started || !lenis) return
  lenis.destroy()
  lenis = null
  started = false
}

/** Smoothly scroll to a `#section` id, accounting for the fixed navbar height. */
export function scrollToSection(href: string) {
  const id = href.startsWith('#') ? href.slice(1) : href
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset: -72, duration: 1.3 })
  } else {
    // reduced-motion fallback — Lenis never started, jump instantly
    const top = el.getBoundingClientRect().top + window.scrollY - 72
    window.scrollTo({ top })
  }
}

export { ScrollTrigger }
