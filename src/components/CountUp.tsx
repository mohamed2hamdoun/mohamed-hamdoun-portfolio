import { animate, useInView } from 'framer-motion'
import { useEffect, useRef } from 'react'

interface CountUpProps {
  to: number
  suffix?: string
  className?: string
}

/** Animates 0 → `to` the first time it scrolls into view. */
export default function CountUp({ to, suffix = '', className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })

  useEffect(() => {
    if (!inView || !ref.current) return
    const controls = animate(0, to, {
      duration: 1.6,
      ease: [0.21, 0.47, 0.32, 0.98],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`
      },
    })
    return () => controls.stop()
  }, [inView, to, suffix])

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  )
}
