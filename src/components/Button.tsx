import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useRef, type ReactNode, type MouseEvent } from 'react'
import { scrollToSection } from '../lib/smoothScroll'

interface ButtonProps {
  href: string
  children: ReactNode
  variant?: 'primary' | 'ghost'
  external?: boolean
  className?: string
}

/**
 * Magnetic pill button — the label subtly follows the cursor and snaps
 * back on leave. Renders as an anchor so it works for #sections and URLs.
 */
export default function Button({
  href,
  children,
  variant = 'primary',
  external = false,
  className = '',
}: ButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 })

  const handleMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    x.set((e.clientX - rect.left - rect.width / 2) * 0.25)
    y.set((e.clientY - rect.top - rect.height / 2) * 0.35)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith('#')) {
      e.preventDefault()
      scrollToSection(href)
    }
  }

  const styles =
    variant === 'primary'
      ? 'bg-accent text-void hover:bg-accent-soft shadow-[0_0_28px_rgba(34,211,238,0.35)] hover:shadow-[0_0_44px_rgba(34,211,238,0.55)]'
      : 'border border-line text-white hover:border-accent/60 hover:text-accent-soft hover:shadow-[0_0_28px_rgba(34,211,238,0.15)]'

  return (
    <motion.a
      ref={ref}
      href={href}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onClick={handleClick}
      style={{ x: sx, y: sy }}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer noopener' : undefined}
      className={`inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-display text-sm font-semibold tracking-wide transition-colors duration-300 ${styles} ${className}`}
    >
      {children}
    </motion.a>
  )
}
