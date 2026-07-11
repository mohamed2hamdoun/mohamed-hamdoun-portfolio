import { Html, MeshDistortMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { SECTIONS, type SectionId } from '../data/sections'
import { useSiteStore } from '../store/siteStore'
import { pointerNDC } from './pointerState'

/* ================================================================== */
/* helpers                                                             */
/* ================================================================== */

function fibonacciSphere(count: number, radius: number): Float32Array {
  const positions = new Float32Array(count * 3)
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = golden * i
    positions[i * 3] = Math.cos(theta) * r * radius
    positions[i * 3 + 1] = y * radius
    positions[i * 3 + 2] = Math.sin(theta) * r * radius
  }
  return positions
}

function buildConnections(nodes: Float32Array, threshold: number): Float32Array {
  const segments: number[] = []
  const count = nodes.length / 3
  const t2 = threshold * threshold
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const dx = nodes[i * 3] - nodes[j * 3]
      const dy = nodes[i * 3 + 1] - nodes[j * 3 + 1]
      const dz = nodes[i * 3 + 2] - nodes[j * 3 + 2]
      if (dx * dx + dy * dy + dz * dz < t2) {
        segments.push(
          nodes[i * 3], nodes[i * 3 + 1], nodes[i * 3 + 2],
          nodes[j * 3], nodes[j * 3 + 1], nodes[j * 3 + 2],
        )
      }
    }
  }
  return new Float32Array(segments)
}

function makeGlowSprite(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.3, 'rgba(255,255,255,0.45)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

const randomUnit = () =>
  new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()

/** Lets CustomCursor (a plain DOM component outside the canvas) react to the
 *  core's hover/drag/face state, since the canvas itself is pointer-events:none. */
function dispatchCoreCursor(hovered: boolean, dragging: boolean, faceLabel: string | null) {
  window.dispatchEvent(new CustomEvent('core-cursor', { detail: { hovered, dragging, faceLabel } }))
}

/* ================================================================== */
/* static structure data                                               */
/* ================================================================== */

const RINGS = [
  { tilt: [Math.PI / 2, 0, 0], radius: 1.7, tube: 0.03, speed: 0.4, beads: 4 },
  { tilt: [1.25, 0.55, 0.2], radius: 2.0, tube: 0.024, speed: -0.28, beads: 3 },
  { tilt: [-1.15, -0.5, 0.35], radius: 2.3, tube: 0.018, speed: 0.18, beads: 3 },
] as const

const FRAGMENT_COUNT = 22
const BURST_COUNT = 200
/** distance from the cube's center to each face plane */
const HALF_SIZE = 3.0
/** visual size of each face panel (leaves a glowing gap at the cube's edges) */
const FACE_SIZE = 4.7

const FORWARD = new THREE.Vector3(0, 0, 1)

/* ================================================================== */
/* component                                                           */
/* ================================================================== */

interface IdentityCoreProps {
  compact: boolean
  containerRef: RefObject<HTMLDivElement | null>
}

export default function IdentityCore({ compact, containerRef }: IdentityCoreProps) {
  const { camera } = useThree()
  const activeSection = useSiteStore((s) => s.activeSection)
  const openSection = useSiteStore((s) => s.openSection)

  /* ---- refs to every moving part ---- */
  const root = useRef<THREE.Group>(null)
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const nodesGroup = useRef<THREE.Group>(null)
  const wireShell = useRef<THREE.Mesh>(null)
  const ringTilts = useRef<(THREE.Group | null)[]>([])
  const ringSpins = useRef<(THREE.Group | null)[]>([])
  const fragments = useRef<THREE.InstancedMesh>(null)
  const hitSphere = useRef<THREE.Mesh>(null)
  const halo = useRef<THREE.Sprite>(null)
  const coreMesh = useRef<THREE.Mesh>(null)
  const coreLight = useRef<THREE.PointLight>(null)
  const burstPoints = useRef<THREE.Points>(null)
  const faceMeshRefs = useRef<(THREE.Mesh | null)[]>([])
  const faceAnimRefs = useRef<(THREE.Group | null)[]>([])
  const faceMats = useRef<THREE.MeshPhysicalMaterial[]>([])
  const faceEdgeMats = useRef<THREE.LineBasicMaterial[]>([])

  /* ---- shared materials ---- */
  const ringMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }),
    [],
  )
  const beadMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#e0faff', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
    [],
  )
  const nodeMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#67e8f9', size: 0.05, sizeAttenuation: true, transparent: true, opacity: 0.6,
        depthWrite: false, blending: THREE.AdditiveBlending, map: makeGlowSprite(),
      }),
    [],
  )
  const linkMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.14, depthWrite: false, blending: THREE.AdditiveBlending }),
    [],
  )
  const fragMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#94b8ff', emissive: '#1e3a5f', emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.9, transparent: true, opacity: 0.9,
      }),
    [],
  )
  const burstMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#a5f3fc', size: 0.07, sizeAttenuation: true, transparent: true, opacity: 0,
        depthWrite: false, blending: THREE.AdditiveBlending, map: makeGlowSprite(),
      }),
    [],
  )

  /* ---- static geometry ---- */
  const nodeCount = compact ? 60 : 96
  const { nodePositions, linkPositions } = useMemo(() => {
    const nodePositions = fibonacciSphere(nodeCount, 1.3)
    return { nodePositions, linkPositions: buildConnections(nodePositions, compact ? 0.75 : 0.55) }
  }, [nodeCount, compact])

  const faceEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(FACE_SIZE, FACE_SIZE)), [])

  /** orientation quaternion for each face, so local +Z points along its normal */
  const faceQuats = useMemo(
    () => SECTIONS.map((s) => new THREE.Quaternion().setFromUnitVectors(FORWARD, new THREE.Vector3(...s.face))),
    [],
  )

  const fragmentSeeds = useMemo(
    () =>
      Array.from({ length: FRAGMENT_COUNT }, () => ({
        dir: randomUnit(),
        baseR: 3.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
        spin: randomUnit(),
      })),
    [],
  )

  const burstDirs = useMemo(() => {
    const dirs = new Float32Array(BURST_COUNT * 3)
    for (let i = 0; i < BURST_COUNT; i++) {
      const d = randomUnit().multiplyScalar(0.75 + Math.random() * 0.45)
      dirs[i * 3] = d.x
      dirs[i * 3 + 1] = d.y
      dirs[i * 3 + 2] = d.z
    }
    return dirs
  }, [])
  const burstPositions = useMemo(() => new Float32Array(BURST_COUNT * 3), [])

  const haloTexture = useMemo(() => makeGlowSprite(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const raycaster = useMemo(() => new THREE.Raycaster(), [])

  /* ---- interaction state ---- */
  const hoverAmount = useRef(0)
  const hoveredRef = useRef(false)
  const hoveredFaceRef = useRef<SectionId | null>(null)
  const pulseStart = useRef(-1)
  const burstStart = useRef(-1)
  const clockRef = useRef(0)
  const [labelsOn, setLabelsOn] = useState(false)

  /* ---- drag-to-rotate state ---- */
  const pointerDownRef = useRef(false)
  const isDraggingRef = useRef(false)
  const dragMovedRef = useRef(0)
  const dragLastPos = useRef({ x: 0, y: 0 })
  const dragPending = useRef({ x: 0, y: 0 })
  const dragVelocity = useRef({ x: 0, y: 0 })

  /* helper: raycast pointerNDC against the 6 face meshes, return the hit section id */
  const pickFace = (): SectionId | null => {
    raycaster.setFromCamera(pointerNDC, camera)
    const meshes = faceMeshRefs.current.filter((m): m is THREE.Mesh => !!m)
    const hits = raycaster.intersectObjects(meshes, false)
    if (!hits.length) return null
    const idx = faceMeshRefs.current.indexOf(hits[0].object as THREE.Mesh)
    return idx >= 0 ? SECTIONS[idx].id : null
  }

  /* pointer + click/drag + resize listeners */
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      if (el?.closest('a, button, input, textarea, select, [role="button"]')) return
      // touch has no hover pre-state, so seed pointerNDC directly from this tap
      pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1
      if (!hoveredRef.current) return
      pointerDownRef.current = true
      dragMovedRef.current = 0
      dragLastPos.current = { x: e.clientX, y: e.clientY }
      // rotate-drag is desktop-only — touch keeps the hitbox free for page scroll
      isDraggingRef.current = e.pointerType !== 'touch'
      const face = SECTIONS.find((s) => s.id === hoveredFaceRef.current)
      dispatchCoreCursor(true, isDraggingRef.current, face?.label ?? null)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDownRef.current) return
      const dx = e.clientX - dragLastPos.current.x
      const dy = e.clientY - dragLastPos.current.y
      dragLastPos.current = { x: e.clientX, y: e.clientY }
      dragMovedRef.current += Math.abs(dx) + Math.abs(dy)
      if (isDraggingRef.current) {
        dragPending.current.x += dx
        dragPending.current.y += dy
      }
    }

    const endPress = (triggerClick: boolean) => {
      if (!pointerDownRef.current) return
      pointerDownRef.current = false
      isDraggingRef.current = false
      const wasClick = triggerClick && dragMovedRef.current < 6
      if (wasClick) {
        pulseStart.current = clockRef.current
        burstStart.current = clockRef.current
        if (hoveredFaceRef.current) openSection(hoveredFaceRef.current)
      }
      const face = SECTIONS.find((s) => s.id === hoveredFaceRef.current)
      dispatchCoreCursor(hoveredRef.current, false, face?.label ?? null)
    }

    const onPointerUp = () => endPress(true)
    const onPointerCancel = () => endPress(false)

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
    }
  }, [openSection])

  /* ---- open/close choreography: a face flies toward camera & fades,
     the whole cube shrinks and recedes behind the glass content panel.
     Handles all three transitions: closed→open, open→closed, and jumping
     directly from one open section to another (e.g. clicking a different
     nav item while a panel is already open). ---- */
  const prevSection = useRef<SectionId | null>(null)
  useEffect(() => {
    const prevIdx = prevSection.current ? SECTIONS.findIndex((s) => s.id === prevSection.current) : -1
    if (prevIdx >= 0) {
      // the previously-open face resets instantly — it's hidden behind the
      // panel/shrunk cube right now, so the snap is never actually visible
      const g = faceAnimRefs.current[prevIdx]
      const m = faceMats.current[prevIdx]
      if (g && m) {
        gsap.set(g.position, { z: 0 })
        gsap.set(g.scale, { x: 1, y: 1, z: 1 })
        gsap.set(m, { opacity: 0.24 })
      }
    }

    if (activeSection) {
      const idx = SECTIONS.findIndex((s) => s.id === activeSection)
      const g = faceAnimRefs.current[idx]
      const m = faceMats.current[idx]
      if (g && m) {
        gsap.to(g.position, { z: 2.6, duration: 0.7, ease: 'power2.in' })
        gsap.to(g.scale, { x: 1.8, y: 1.8, z: 1.8, duration: 0.7, ease: 'power2.in' })
        gsap.to(m, { opacity: 0, duration: 0.45, delay: 0.15 })
      }
    }
    prevSection.current = activeSection
  }, [activeSection])

  /* ================================================================ */
  /* the per-frame choreography loop                                   */
  /* ================================================================ */
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    clockRef.current = t
    const dt = Math.min(delta, 0.05)
    const focused = activeSection !== null
    const calm = focused ? 0.3 : 1 // dampen ambient motion while a panel is open

    /* ---- idle vs. focused travel & scale ---- */
    const r = root.current!
    const targetX = focused ? 0 : compact ? 0 : 4.0
    // mobile: sink the cube below the headline instead of fighting it for space
    const idleY = compact ? -3.6 : 0
    const targetY = focused ? 0 : idleY
    const targetZ = focused ? -1.6 : 0
    const targetScale = focused ? 0.5 : compact ? 0.62 : 1
    r.position.x = THREE.MathUtils.lerp(r.position.x, targetX, dt * 2.2)
    r.position.y = THREE.MathUtils.lerp(r.position.y, targetY + Math.sin(t * 0.5) * 0.1, dt * 2.2)
    r.position.z = THREE.MathUtils.lerp(r.position.z, targetZ, dt * 2.2)
    r.scale.setScalar(THREE.MathUtils.lerp(r.scale.x, targetScale, dt * 2.2))

    /* ---- canvas dims slightly while a panel is open ---- */
    const container = containerRef.current
    if (container) {
      const current = parseFloat(container.style.opacity || '1')
      container.style.opacity = THREE.MathUtils.lerp(current, focused ? 0.55 : 1, dt * 3).toFixed(3)
    }

    /* ---- generic hover (drives drag-enable + ambient glow) ---- */
    raycaster.setFromCamera(pointerNDC, camera)
    const hovered = hitSphere.current ? raycaster.intersectObject(hitSphere.current, false).length > 0 : false
    if (hovered !== hoveredRef.current) {
      hoveredRef.current = hovered
      setLabelsOn(hovered)
    }
    hoverAmount.current = THREE.MathUtils.lerp(hoverAmount.current, hovered ? 1 : 0, dt * 4)
    const E = hoverAmount.current

    /* ---- specific face hover (drives per-face highlight + click target) ---- */
    const faceId = !focused && hovered ? pickFace() : null
    if (faceId !== hoveredFaceRef.current) {
      hoveredFaceRef.current = faceId
      if (!pointerDownRef.current) {
        const face = SECTIONS.find((s) => s.id === faceId)
        dispatchCoreCursor(hovered, false, face?.label ?? null)
      }
    }

    /* ---- click pulse (exp-decaying ring of energy) ---- */
    let pulse = 0
    if (pulseStart.current >= 0) {
      const k = t - pulseStart.current
      if (k > 2.4) pulseStart.current = -1
      else pulse = Math.exp(-k * 2.2) * Math.abs(Math.sin(k * 7))
    }

    /* ---- mouse tilt with layered parallax ---- */
    const tiltG = tilt.current!
    tiltG.rotation.x = THREE.MathUtils.lerp(tiltG.rotation.x, pointerNDC.y * 0.3 * calm, dt * 2.5)
    tiltG.rotation.z = THREE.MathUtils.lerp(tiltG.rotation.z, -pointerNDC.x * 0.14 * calm, dt * 2.5)

    const sp = spin.current!
    if (isDraggingRef.current) {
      const sensitivity = 0.0062
      const dyaw = dragPending.current.x * sensitivity
      const dpitch = dragPending.current.y * sensitivity
      sp.rotation.y += dyaw
      sp.rotation.x += dpitch
      dragVelocity.current.x = THREE.MathUtils.lerp(dragVelocity.current.x, dyaw, 0.5)
      dragVelocity.current.y = THREE.MathUtils.lerp(dragVelocity.current.y, dpitch, 0.5)
      dragPending.current.x = 0
      dragPending.current.y = 0
    } else {
      sp.rotation.y += dt * 0.1 * calm
      if (Math.abs(dragVelocity.current.x) > 4e-5 || Math.abs(dragVelocity.current.y) > 4e-5) {
        sp.rotation.y += dragVelocity.current.x
        sp.rotation.x += dragVelocity.current.y
        dragVelocity.current.x *= 0.945
        dragVelocity.current.y *= 0.945
      }
    }

    const ng = nodesGroup.current!
    ng.rotation.y += dt * 0.05 * calm
    ng.rotation.x = THREE.MathUtils.lerp(ng.rotation.x, pointerNDC.y * 0.12 * calm, dt * 1.2)

    if (wireShell.current) {
      wireShell.current.rotation.y -= dt * 0.03 * calm
      wireShell.current.rotation.x += dt * 0.015 * calm
    }

    /* ---- rings spin ---- */
    RINGS.forEach((ring, i) => {
      const spinG = ringSpins.current[i]
      if (!spinG) return
      spinG.rotation.z += dt * ring.speed * calm * (1 + pulse * 2)
    })

    /* ---- mechanical fragments drift, orbiting just outside the cube ---- */
    const fr = fragments.current
    if (fr) {
      fragmentSeeds.forEach((seed, i) => {
        const dist = seed.baseR + Math.sin(t * seed.speed + seed.phase) * 0.1
        dummy.position.copy(seed.dir).multiplyScalar(dist)
        dummy.rotation.set(t * seed.speed * seed.spin.x, t * seed.speed * seed.spin.y, seed.phase)
        dummy.updateMatrix()
        fr.setMatrixAt(i, dummy.matrix)
      })
      fr.instanceMatrix.needsUpdate = true
    }

    /* ---- core pulse ---- */
    const breathe = 1 + Math.sin(t * 1.6) * 0.035 + pulse * 0.28
    coreMesh.current?.scale.setScalar(breathe)
    const coreMat = coreMesh.current?.material as THREE.MeshStandardMaterial | undefined
    if (coreMat) {
      coreMat.emissiveIntensity = 1.0 + E * 0.7 + pulse * 2.2
    }
    if (coreLight.current) {
      coreLight.current.intensity = 9 + pulse * 26
    }
    if (halo.current) {
      halo.current.scale.setScalar(3.3 * breathe)
      const sm = halo.current.material as THREE.SpriteMaterial
      sm.opacity = 0.15 + E * 0.08 + pulse * 0.3
    }

    /* ---- per-face highlight (skipped while a panel is open/opening — the
       GSAP fly-open tween owns that face's opacity during the transition,
       and fighting it here every frame would make it flicker) ---- */
    if (!focused) {
      SECTIONS.forEach((s, i) => {
        const mat = faceMats.current[i]
        const edgeMat = faceEdgeMats.current[i]
        if (!mat || !edgeMat) return
        const isHovered = hoveredFaceRef.current === s.id
        const targetOpacity = isHovered ? 0.5 : 0.24
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, dt * 6)
        edgeMat.opacity = THREE.MathUtils.lerp(edgeMat.opacity, isHovered ? 0.95 : 0.45, dt * 6)
      })
    }

    /* ---- click burst ---- */
    const bp = burstPoints.current
    if (bp) {
      if (burstStart.current >= 0) {
        const k = (t - burstStart.current) / 1.15
        if (k >= 1) {
          burstStart.current = -1
          burstMat.opacity = 0
        } else {
          const ease = 1 - Math.pow(1 - k, 3)
          for (let i = 0; i < BURST_COUNT; i++) {
            const dist = 0.7 + ease * 5.2
            burstPositions[i * 3] = burstDirs[i * 3] * dist
            burstPositions[i * 3 + 1] = burstDirs[i * 3 + 1] * dist
            burstPositions[i * 3 + 2] = burstDirs[i * 3 + 2] * dist
          }
          bp.geometry.attributes.position.needsUpdate = true
          burstMat.opacity = 0.9 * (1 - k)
        }
      }
    }
  })

  /* ================================================================ */
  /* structure                                                         */
  /* ================================================================ */
  return (
    <group ref={root}>
      <group ref={tilt}>
        <group ref={spin}>
          {/* ---- inner emissive core ---- */}
          <mesh ref={coreMesh}>
            <icosahedronGeometry args={[0.78, compact ? 3 : 5]} />
            <MeshDistortMaterial
              color="#061426"
              emissive="#22d3ee"
              emissiveIntensity={1.2}
              roughness={0.18}
              metalness={0.8}
              distort={0.42}
              speed={2}
            />
          </mesh>
          <pointLight ref={coreLight} intensity={9} distance={7} decay={1.8} color="#22d3ee" />

          {/* ---- data-node lattice ---- */}
          <group ref={nodesGroup}>
            <points>
              <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[nodePositions, 3]} />
              </bufferGeometry>
              <primitive object={nodeMat} attach="material" />
            </points>
            <lineSegments>
              <bufferGeometry>
                <bufferAttribute attach="attributes-position" args={[linkPositions, 3]} />
              </bufferGeometry>
              <primitive object={linkMat} attach="material" />
            </lineSegments>
          </group>

          {/* ---- three beaded gyro rings ---- */}
          {RINGS.map((ring, i) => (
            <group key={i} rotation={ring.tilt as unknown as [number, number, number]} ref={(el) => { ringTilts.current[i] = el }}>
              <group ref={(el) => { ringSpins.current[i] = el }}>
                <mesh>
                  <torusGeometry args={[ring.radius, ring.tube, 8, compact ? 64 : 128]} />
                  <primitive object={ringMat} attach="material" />
                </mesh>
                {Array.from({ length: ring.beads }, (_, b) => {
                  const a = (b / ring.beads) * Math.PI * 2
                  return (
                    <mesh key={b} position={[Math.cos(a) * ring.radius, Math.sin(a) * ring.radius, 0]}>
                      <sphereGeometry args={[0.05, 12, 12]} />
                      <primitive object={beadMat} attach="material" />
                    </mesh>
                  )
                })}
              </group>
            </group>
          ))}

          {/* ---- mechanical fragments orbiting just outside the cube ---- */}
          <instancedMesh ref={fragments} args={[undefined, undefined, FRAGMENT_COUNT]}>
            <octahedronGeometry args={[0.07, 0]} />
            <primitive object={fragMat} attach="material" />
          </instancedMesh>

          <mesh ref={wireShell}>
            <icosahedronGeometry args={[3.35, 1]} />
            <meshBasicMaterial color="#8b5cf6" wireframe transparent opacity={0.04} depthWrite={false} />
          </mesh>
        </group>

        {/* ---- the six interactive cube faces — this IS the navigation ---- */}
        {SECTIONS.map((s, i) => {
          const facePos = new THREE.Vector3(...s.face).multiplyScalar(HALF_SIZE)
          return (
            <group key={s.id} position={facePos} quaternion={faceQuats[i]}>
              <group ref={(el) => { faceAnimRefs.current[i] = el }}>
                <mesh
                  ref={(el) => {
                    faceMeshRefs.current[i] = el
                  }}
                >
                  <planeGeometry args={[FACE_SIZE, FACE_SIZE]} />
                  <meshPhysicalMaterial
                    ref={(el) => {
                      if (el) faceMats.current[i] = el
                    }}
                    color={s.accent}
                    transparent
                    opacity={0.24}
                    roughness={0.2}
                    metalness={0.3}
                    side={THREE.FrontSide}
                    depthWrite={false}
                  />
                </mesh>
                <lineSegments geometry={faceEdges}>
                  <lineBasicMaterial
                    ref={(el) => {
                      if (el) faceEdgeMats.current[i] = el
                    }}
                    color={s.accent}
                    transparent
                    opacity={0.45}
                    depthWrite={false}
                  />
                </lineSegments>
                {!compact && (
                  <Html center distanceFactor={9} style={{ pointerEvents: 'none' }} zIndexRange={[5, 0]}>
                    <div
                      className={`flex flex-col items-center gap-2 whitespace-nowrap transition-all duration-500 ${
                        labelsOn ? 'translate-y-0 opacity-90' : 'translate-y-1.5 opacity-45'
                      }`}
                    >
                      <div style={{ color: s.accent }}>
                        <s.Icon className="h-6 w-6" />
                      </div>
                      <span
                        className="font-display text-base font-bold tracking-tight text-white"
                        style={{ textShadow: `0 0 20px ${s.accent}` }}
                      >
                        {s.label}
                      </span>
                      <span className="font-mono text-[9px] tracking-[0.3em] uppercase" style={{ color: s.accent }}>
                        {s.eyebrow}
                      </span>
                    </div>
                  </Html>
                )}
              </group>
            </group>
          )
        })}
      </group>

      {/* ---- halo glow (billboard) ---- */}
      <sprite ref={halo} scale={3.3}>
        <spriteMaterial map={haloTexture} color="#22d3ee" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      {/* ---- click burst particles ---- */}
      <points ref={burstPoints} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[burstPositions, 3]} />
        </bufferGeometry>
        <primitive object={burstMat} attach="material" />
      </points>

      {/* ---- invisible hover target (generic hover + drag-enable) ---- */}
      <mesh ref={hitSphere} visible={false}>
        <sphereGeometry args={[3.6, 12, 12]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  )
}
