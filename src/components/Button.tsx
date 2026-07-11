import { motion, useMotionValue, useSpring } from 'framer-motion'
import type { ReactNode, MouseEvent } from 'react'

interface ButtonProps {
  /** real link (external URL, mailto:, etc.) — renders as an anchor */
  href?: string
  /** internal action (e.g. opening a section) — renders as a button */
  onClick?: () => void
  children: ReactNode
  variant?: 'primary' | 'ghost'
  external?: boolean
  className?: string
}

/** Magnetic pill button — the label subtly follows the cursor and snaps back on leave. */
export default function Button({ href, onClick, children, variant = 'primary', external = false, className = '' }: ButtonProps) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 })

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - rect.left - rect.width / 2) * 0.25)
    y.set((e.clientY - rect.top - rect.height / 2) * 0.35)
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  const styles =
    variant === 'primary'
      ? 'bg-accent text-void hover:bg-accent-soft shadow-[0_0_28px_rgba(34,211,238,0.35)] hover:shadow-[0_0_44px_rgba(34,211,238,0.55)]'
      : 'border border-line text-white hover:border-accent/60 hover:text-accent-soft hover:shadow-[0_0_28px_rgba(34,211,238,0.15)]'

  const className_ = `inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-display text-sm font-semibold tracking-wide transition-colors duration-300 ${styles} ${className}`

  if (onClick) {
    return (
      <motion.button onClick={onClick} onMouseMove={handleMove} onMouseLeave={reset} style={{ x: sx, y: sy }} className={className_}>
        {children}
      </motion.button>
    )
  }

  return (
    <motion.a
      href={href}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ x: sx, y: sy }}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer noopener' : undefined}
      className={className_}
    >
      {children}
    </motion.a>
  )
}
