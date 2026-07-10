import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Fragment, useRef } from 'react'

gsap.registerPlugin(useGSAP)

interface SplitRevealProps {
  text: string
  /** applies the site's gradient-text treatment to every word (fine for short headings) */
  gradient?: boolean
  className?: string
  delay?: number
  /** false = play immediately on mount (for above-the-fold text); true = wait for scroll into view */
  onScroll?: boolean
}

/**
 * Word-mask reveal: each word sits inside an overflow-hidden mask and
 * slides/fades up into place, staggered, via GSAP. Visibility is driven by
 * a plain IntersectionObserver rather than ScrollTrigger — this is a
 * one-shot "reveal once" trigger with no scrubbing/pinning, so the lighter
 * browser-native API is the right tool (ScrollTrigger's continuous
 * scroll-scrub is put to use elsewhere — see ScrollProgress.tsx).
 */
export default function SplitReveal({
  text,
  gradient = false,
  className = '',
  delay = 0,
  onScroll = true,
}: SplitRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const container = containerRef.current
      const words = container?.querySelectorAll<HTMLElement>('[data-word]')
      if (!container || !words?.length) return

      gsap.set(words, { yPercent: 115, opacity: 0 })

      const play = () =>
        gsap.to(words, {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          delay,
          stagger: 0.07,
          ease: 'power3.out',
        })

      if (!onScroll) {
        play()
        return
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            play()
            observer.disconnect()
          }
        },
        { rootMargin: '0px 0px -12% 0px', threshold: 0.01 },
      )
      observer.observe(container)
      return () => observer.disconnect()
    },
    { scope: containerRef, dependencies: [delay, onScroll] },
  )

  const words = text.split(' ')

  return (
    <span ref={containerRef} className={className}>
      {words.map((word, i) => (
        // the space is a plain sibling text node, OUTSIDE the masked/animated
        // inline-block — spaces as the last char *inside* an inline-block get
        // collapsed to zero width by some browsers, which was eating them
        <Fragment key={i}>
          <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <span data-word className={`inline-block will-change-transform ${gradient ? 'text-gradient' : ''}`}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  )
}
