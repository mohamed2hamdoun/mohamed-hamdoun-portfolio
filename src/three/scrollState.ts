import * as THREE from 'three'

/**
 * Scroll choreography for the Identity Core.
 *
 * Each page section has a keyframe describing where the core sits, how far
 * it is exploded open, how bright it glows, its accent mood color, and how
 * dimmed the whole canvas is. As the user scrolls, we blend between the
 * keyframes of the current and next section — the core "travels" through
 * the page like a scene actor.
 */

export const SECTION_IDS = [
  'home',
  'about',
  'skills',
  'projects',
  'research',
  'journey',
  'contact',
] as const

export interface CoreKeyframe {
  x: number
  y: number
  z: number
  scale: number
  /** 0 = assembled, 1 = fully exploded */
  open: number
  /** core glow multiplier */
  glow: number
  /** canvas opacity for this section */
  dim: number
  mood: THREE.Color
}

const cyan = () => new THREE.Color('#22d3ee')
const teal = () => new THREE.Color('#2dd4bf')
const sky = () => new THREE.Color('#60a5fa')
const violet = () => new THREE.Color('#8b5cf6')

/* prettier-ignore */
const DESKTOP: CoreKeyframe[] = [
  { x:  2.1, y:  0.0, z:  0.0, scale: 1.00, open: 0.06, glow: 1.00, dim: 1.00, mood: cyan()    }, // home
  { x:  2.7, y:  0.1, z:  0.0, scale: 0.82, open: 0.70, glow: 1.25, dim: 0.95, mood: teal()    }, // about — core opens
  { x: -2.8, y:  0.0, z:  0.0, scale: 0.62, open: 0.35, glow: 0.90, dim: 0.80, mood: sky()     }, // skills
  { x:  2.9, y:  0.0, z:  0.0, scale: 0.55, open: 0.22, glow: 0.80, dim: 0.60, mood: violet()  }, // projects
  { x: -2.9, y:  0.0, z:  0.0, scale: 0.62, open: 0.85, glow: 1.15, dim: 0.85, mood: cyan()    }, // research — data mode
  { x:  0.0, y:  0.0, z: -1.2, scale: 0.70, open: 0.45, glow: 0.75, dim: 0.40, mood: sky()     }, // journey
  { x:  0.0, y: -2.6, z: -0.6, scale: 0.92, open: 0.40, glow: 1.35, dim: 1.00, mood: cyan()    }, // contact — rises from below, bright
]

/* prettier-ignore */
const MOBILE: CoreKeyframe[] = [
  { x: 0, y:  0.7, z: -0.8, scale: 0.8, open: 0.06, glow: 1.00, dim: 0.95, mood: cyan()    },
  { x: 0, y:  0.0, z: -1.0, scale: 0.70, open: 0.70, glow: 1.20, dim: 0.50, mood: teal()    },
  { x: 0, y:  0.0, z: -1.5, scale: 0.60, open: 0.35, glow: 0.90, dim: 0.40, mood: sky()     },
  { x: 0, y:  0.0, z: -1.5, scale: 0.55, open: 0.22, glow: 0.80, dim: 0.35, mood: violet()  },
  { x: 0, y:  0.0, z: -1.5, scale: 0.60, open: 0.85, glow: 1.10, dim: 0.45, mood: cyan()    },
  { x: 0, y:  0.0, z: -1.5, scale: 0.65, open: 0.45, glow: 0.75, dim: 0.30, mood: sky()     },
  { x: 0, y: -2.4, z: -0.6, scale: 0.85, open: 0.40, glow: 1.30, dim: 0.90, mood: cyan()    },
]

/** shared pointer in normalized device coords, fed by CoreScene listeners */
export const pointerNDC = new THREE.Vector2(0, 0)

let anchors: number[] = []

/** Re-measure where each section starts (call on resize / after layout settles). */
export function refreshAnchors() {
  const vh = window.innerHeight
  anchors = SECTION_IDS.map((id) => {
    const el = document.getElementById(id)
    if (!el) return 0
    return el.getBoundingClientRect().top + window.scrollY - vh * 0.45
  })
  anchors[0] = Math.min(anchors[0], 0)
}

const smooth = (t: number) => t * t * (3 - 2 * t)

/** Blend the keyframes for the current scroll position into `out`. */
export function sampleConfig(out: CoreKeyframe, compact: boolean) {
  const keys = compact ? MOBILE : DESKTOP
  if (anchors.length === 0) refreshAnchors()

  const y = window.scrollY
  let i = 0
  while (i < anchors.length - 1 && y >= anchors[i + 1]) i++

  const a = keys[i]
  const b = keys[Math.min(i + 1, keys.length - 1)]
  const span = (anchors[i + 1] ?? anchors[i] + 1) - anchors[i]
  const raw = span > 0 ? THREE.MathUtils.clamp((y - anchors[i]) / span, 0, 1) : 0
  // hold this section's configuration for its first half, then transition
  const t = smooth(THREE.MathUtils.clamp((raw - 0.5) / 0.5, 0, 1))

  out.x = THREE.MathUtils.lerp(a.x, b.x, t)
  out.y = THREE.MathUtils.lerp(a.y, b.y, t)
  out.z = THREE.MathUtils.lerp(a.z, b.z, t)
  out.scale = THREE.MathUtils.lerp(a.scale, b.scale, t)
  out.open = THREE.MathUtils.lerp(a.open, b.open, t)
  out.glow = THREE.MathUtils.lerp(a.glow, b.glow, t)
  out.dim = THREE.MathUtils.lerp(a.dim, b.dim, t)
  out.mood.lerpColors(a.mood, b.mood, t)
}

export function makeWorkingKeyframe(): CoreKeyframe {
  return { x: 0, y: 0, z: 0, scale: 1, open: 0, glow: 1, dim: 1, mood: cyan() }
}
