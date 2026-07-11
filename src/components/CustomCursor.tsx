import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'

type CursorMode = 'default' | 'hover' | 'view' | 'drag' | 'dragging' | 'face'

const LABELS: Partial<Record<CursorMode, string>> = {
  view: 'VIEW',
  drag: 'SPIN',
}

const GROWN: CursorMode[] = ['hover', 'view', 'drag', 'dragging', 'face']

/**
 * Desktop-only magnetic cursor: a tight dot plus a lagging ring built with
 * gsap.quickTo (cheaper than a spring per-frame — it just sets a GSAP-owned
 * transform tween target each pointermove). Reacts to:
 *  - any `a`/`button`/[role=button] → subtle grow
 *  - anything tagged `data-cursor="view"` → grow + "VIEW" label
 *  - the Identity Core's hover/drag/face state, broadcast via a `core-cursor`
 *    CustomEvent from three/IdentityCore.tsx (the 3D canvas has no DOM
 *    hit-target, so it can't rely on pointerover like everything else) —
 *    hovering a specific cube face shows "OPEN <Section>" instead of SPIN
 */
export default function CustomCursor() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const [mode, setMode] = useState<CursorMode>('default')
  const [faceLabel, setFaceLabel] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const readyRef = useRef(false)

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return

    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.1, ease: 'power3.out' })
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.1, ease: 'power3.out' })
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.45, ease: 'power3.out' })
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.45, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      // stay hidden (rather than flying in from 0,0) until the first real move
      if (!readyRef.current) {
        readyRef.current = true
        setReady(true)
        gsap.set([dotRef.current, ringRef.current], { x: e.clientX, y: e.clientY })
        return
      }
      dotX(e.clientX)
      dotY(e.clientY)
      ringX(e.clientX)
      ringY(e.clientY)
    }

    const onOver = (e: PointerEvent) => {
      const target = e.target as HTMLElement
      const tagged = target.closest('[data-cursor]') as HTMLElement | null
      if (tagged) {
        setMode((tagged.getAttribute('data-cursor') as CursorMode) ?? 'hover')
        return
      }
      setMode(target.closest('a, button, [role="button"]') ? 'hover' : 'default')
    }

    const onCoreCursor = (e: Event) => {
      const { hovered, dragging, faceLabel: label } = (
        e as CustomEvent<{ hovered: boolean; dragging: boolean; faceLabel: string | null }>
      ).detail
      setFaceLabel(label)
      setMode(dragging ? 'dragging' : label ? 'face' : hovered ? 'drag' : 'default')
    }

    const onDown = () => gsap.to(ringRef.current, { scale: 0.75, duration: 0.25, ease: 'power2.out' })
    const onUp = () => gsap.to(ringRef.current, { scale: 1, duration: 0.35, ease: 'back.out(2)' })

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('core-cursor', onCoreCursor)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('core-cursor', onCoreCursor)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled])

  if (!enabled) return null

  const label = mode === 'face' ? `OPEN ${faceLabel}` : LABELS[mode]
  const grown = GROWN.includes(mode)
  const dragging = mode === 'dragging'

  return (
    <>
      <div
        ref={dotRef}
        className={`pointer-events-none fixed top-0 left-0 z-[100] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent transition-opacity duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        ref={ringRef}
        className={`pointer-events-none fixed top-0 left-0 z-[100] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-300 ${
          ready ? 'opacity-100' : 'opacity-0'
        } ${
          grown ? 'h-16 w-16' : 'h-8 w-8'
        } ${
          dragging
            ? 'border-violet bg-violet/20'
            : mode === 'drag'
              ? 'border-accent bg-accent/15'
              : grown
                ? 'border-accent/70 bg-accent/10'
                : 'border-accent/40'
        }`}
      >
        {label && <span className="font-mono text-[9px] tracking-[0.15em] text-accent-soft">{label}</span>}
      </div>
    </>
  )
}
