import { useRef, type ReactNode, type MouseEvent, type CSSProperties } from 'react'

interface TiltCardProps {
  children: ReactNode
  className?: string
  /** max tilt in degrees */
  tilt?: number
  /** how far the card drifts toward the cursor, in px per px of offset from center (0 disables) */
  magnet?: number
  style?: CSSProperties
}

/**
 * 3D tilt + magnetic pull + cursor spotlight wrapper. Sets --spot-x/--spot-y
 * for the .spotlight-card CSS effect, and drives both the rotation and the
 * subtle translate-toward-cursor from one combined transform string so they
 * never fight each other (two different animation sources on the same
 * `transform` property is a classic bug — see the tilt+magnet math below).
 */
export default function TiltCard({ children, className = '', tilt = 5, magnet = 0.05, style }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    el.style.setProperty('--spot-x', `${px * 100}%`)
    el.style.setProperty('--spot-y', `${py * 100}%`)
    const mx = (px - 0.5) * rect.width * magnet
    const my = (py - 0.5) * rect.height * magnet
    el.style.transform = `perspective(900px) translate3d(${mx}px, ${my}px, 0) rotateX(${(0.5 - py) * tilt}deg) rotateY(${(px - 0.5) * tilt}deg)`
  }

  const reset = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'perspective(900px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)'
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={style}
      className={`spotlight-card transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  )
}
