import { useRef, type ReactNode, type MouseEvent, type CSSProperties } from 'react'

interface TiltCardProps {
  children: ReactNode
  className?: string
  /** max tilt in degrees */
  tilt?: number
  style?: CSSProperties
}

/**
 * 3D tilt + cursor spotlight wrapper. Sets --spot-x/--spot-y for the
 * .spotlight-card CSS effect and applies a perspective tilt toward the cursor.
 */
export default function TiltCard({ children, className = '', tilt = 5, style }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    el.style.setProperty('--spot-x', `${px * 100}%`)
    el.style.setProperty('--spot-y', `${py * 100}%`)
    el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * tilt}deg) rotateY(${(px - 0.5) * tilt}deg)`
  }

  const reset = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)'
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
