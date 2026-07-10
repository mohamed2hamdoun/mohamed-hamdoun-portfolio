import { Html } from '@react-three/drei'
import { MeshDistortMaterial } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { makeWorkingKeyframe, pointerNDC, refreshAnchors, sampleConfig } from './scrollState'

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
 *  core's hover/drag state, since the canvas itself is pointer-events:none. */
function dispatchCoreCursor(hovered: boolean, dragging: boolean) {
  window.dispatchEvent(new CustomEvent('core-cursor', { detail: { hovered, dragging } }))
}

/* ================================================================== */
/* static structure data                                               */
/* ================================================================== */

/** gyro rings: tilt, radius, spin speed, explode offset along plane normal */
const RINGS = [
  { tilt: [Math.PI / 2, 0, 0], radius: 1.95, tube: 0.035, speed: 0.4, sep: -0.85, beads: 4 },
  { tilt: [1.25, 0.55, 0.2], radius: 2.35, tube: 0.026, speed: -0.28, sep: 0.0, beads: 3 },
  { tilt: [-1.15, -0.5, 0.35], radius: 2.7, tube: 0.02, speed: 0.18, sep: 0.9, beads: 3 },
] as const

/** floating glass panels: direction on sphere + optional HUD label */
const PANELS = [
  { dir: new THREE.Vector3(0.9, 0.35, 0.35).normalize(), w: 0.62, h: 0.4, label: 'NEURAL ENGINE' },
  { dir: new THREE.Vector3(-0.85, 0.5, 0.2).normalize(), w: 0.5, h: 0.34, label: 'RESEARCH LAB' },
  { dir: new THREE.Vector3(-0.2, -0.9, 0.45).normalize(), w: 0.56, h: 0.36, label: 'STORY UNIT' },
  { dir: new THREE.Vector3(0.3, 0.85, -0.5).normalize(), w: 0.42, h: 0.3, label: null },
  { dir: new THREE.Vector3(0.65, -0.55, -0.55).normalize(), w: 0.46, h: 0.3, label: null },
  { dir: new THREE.Vector3(-0.55, -0.1, -0.85).normalize(), w: 0.4, h: 0.28, label: null },
] as const

const FRAGMENT_COUNT = 26
const BURST_COUNT = 200

/* ================================================================== */
/* component                                                           */
/* ================================================================== */

interface IdentityCoreProps {
  compact: boolean
  /** the fixed canvas wrapper — its opacity is choreographed per section */
  containerRef: RefObject<HTMLDivElement | null>
}

export default function IdentityCore({ compact, containerRef }: IdentityCoreProps) {
  const { camera } = useThree()

  /* ---- refs to every moving part ---- */
  const root = useRef<THREE.Group>(null)
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const nodesGroup = useRef<THREE.Group>(null)
  const orbitsGroup = useRef<THREE.Group>(null)
  const wireShell = useRef<THREE.Mesh>(null)
  const ringTilts = useRef<(THREE.Group | null)[]>([])
  const ringSpins = useRef<(THREE.Group | null)[]>([])
  const panelRefs = useRef<(THREE.Group | null)[]>([])
  const fragments = useRef<THREE.InstancedMesh>(null)
  const hitSphere = useRef<THREE.Mesh>(null)
  const halo = useRef<THREE.Sprite>(null)
  const coreMesh = useRef<THREE.Mesh>(null)
  const coreLight = useRef<THREE.PointLight>(null)
  const burstPoints = useRef<THREE.Points>(null)

  /* ---- materials we retint every frame with the section mood ---- */
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.38,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const beadMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#e0faff',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const nodeMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#67e8f9',
        size: 0.05,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        map: makeGlowSprite(),
      }),
    [],
  )
  const linkMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const panelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0e1a33',
        transparent: true,
        opacity: 0.4,
        roughness: 0.25,
        metalness: 0.7,
      }),
    [],
  )
  const panelEdgeMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  )
  const fragMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#94b8ff',
        emissive: '#1e3a5f',
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.9,
        transparent: true,
        opacity: 0.9,
      }),
    [],
  )
  const shellMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#7dd3fc',
        transparent: true,
        opacity: 0.07,
        roughness: 0.05,
        metalness: 0,
        clearcoat: 1,
        depthWrite: false,
      }),
    [],
  )
  const rimMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#22d3ee',
        transparent: true,
        opacity: 0.05,
        side: THREE.BackSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const orbitMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#8b5cf6',
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const burstMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#a5f3fc',
        size: 0.07,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        map: makeGlowSprite(),
      }),
    [],
  )

  /* ---- static geometry ---- */
  const nodeCount = compact ? 60 : 96
  const { nodePositions, linkPositions } = useMemo(() => {
    const nodePositions = fibonacciSphere(nodeCount, 1.5)
    return { nodePositions, linkPositions: buildConnections(nodePositions, compact ? 0.85 : 0.62) }
  }, [nodeCount, compact])

  const orbitCircle = useMemo(() => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)))
    }
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [])

  const panelEdges = useMemo(
    () => PANELS.map((p) => new THREE.EdgesGeometry(new THREE.BoxGeometry(p.w, p.h, 0.02))),
    [],
  )

  const fragmentSeeds = useMemo(
    () =>
      Array.from({ length: FRAGMENT_COUNT }, () => ({
        dir: randomUnit(),
        baseR: 2.0 + Math.random() * 0.9,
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
  const cfg = useMemo(() => makeWorkingKeyframe(), [])

  /* ---- interaction state (refs = no re-render; state = HUD labels) ---- */
  const hoverAmount = useRef(0)
  const hoveredRef = useRef(false)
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

  /* pointer + click/drag + layout listeners */
  useEffect(() => {
    refreshAnchors()
    const t1 = setTimeout(refreshAnchors, 800)
    const t2 = setTimeout(refreshAnchors, 2500)
    const onResize = () => refreshAnchors()

    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      // don't steal clicks from real UI
      if (el?.closest('a, button, input, textarea, select, [role="button"]')) return
      if (!hoveredRef.current) return
      pointerDownRef.current = true
      dragMovedRef.current = 0
      dragLastPos.current = { x: e.clientX, y: e.clientY }
      // rotate-drag is desktop-only — touch keeps the hitbox free for page scroll
      isDraggingRef.current = e.pointerType !== 'touch'
      dispatchCoreCursor(true, isDraggingRef.current)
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
      dispatchCoreCursor(hoveredRef.current, false)
      if (triggerClick && dragMovedRef.current < 6) {
        pulseStart.current = clockRef.current
        burstStart.current = clockRef.current
      }
    }

    const onPointerUp = () => endPress(true)
    const onPointerCancel = () => endPress(false)

    window.addEventListener('resize', onResize)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerCancel)
    }
  }, [])

  /* ================================================================ */
  /* the choreography loop                                             */
  /* ================================================================ */
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    clockRef.current = t
    const dt = Math.min(delta, 0.05)

    sampleConfig(cfg, compact)

    /* ---- travel & scale ---- */
    const r = root.current!
    r.position.x = THREE.MathUtils.lerp(r.position.x, cfg.x, dt * 2.2)
    r.position.y = THREE.MathUtils.lerp(r.position.y, cfg.y + Math.sin(t * 0.5) * 0.1, dt * 2.2)
    r.position.z = THREE.MathUtils.lerp(r.position.z, cfg.z, dt * 2.2)
    const s = THREE.MathUtils.lerp(r.scale.x, cfg.scale, dt * 2.2)
    r.scale.setScalar(s)

    /* ---- canvas dim per section ---- */
    const container = containerRef.current
    if (container) {
      const current = parseFloat(container.style.opacity || '1')
      container.style.opacity = THREE.MathUtils.lerp(current, cfg.dim, dt * 3).toFixed(3)
    }

    /* ---- hover detection (canvas is pointer-events:none, so we raycast) ---- */
    raycaster.setFromCamera(pointerNDC, camera)
    const hovered = hitSphere.current
      ? raycaster.intersectObject(hitSphere.current, false).length > 0
      : false
    if (hovered !== hoveredRef.current) {
      hoveredRef.current = hovered
      setLabelsOn(hovered)
      // CustomCursor owns the visual affordance now; just tell it the state changed
      if (!pointerDownRef.current) dispatchCoreCursor(hovered, false)
    }
    hoverAmount.current = THREE.MathUtils.lerp(hoverAmount.current, hovered ? 1 : 0, dt * 4)
    const E = hoverAmount.current

    /* ---- click pulse (exp-decaying ring of energy) ---- */
    let pulse = 0
    if (pulseStart.current >= 0) {
      const k = t - pulseStart.current
      if (k > 2.4) pulseStart.current = -1
      else pulse = Math.exp(-k * 2.2) * Math.abs(Math.sin(k * 7))
    }

    /* total separation driving the exploded view */
    const open = THREE.MathUtils.clamp(cfg.open + E * 0.3 + pulse * 0.5, 0, 1.4)

    /* ---- mouse tilt with layered parallax ---- */
    const tiltG = tilt.current!
    tiltG.rotation.x = THREE.MathUtils.lerp(tiltG.rotation.x, pointerNDC.y * 0.3, dt * 2.5)
    tiltG.rotation.z = THREE.MathUtils.lerp(tiltG.rotation.z, -pointerNDC.x * 0.14, dt * 2.5)

    const sp = spin.current!
    if (isDraggingRef.current) {
      // live drag: pointer delta drives rotation directly, and feeds a
      // smoothed velocity estimate so releasing keeps the spin going
      const sensitivity = 0.0062
      const dyaw = dragPending.current.x * sensitivity
      const dpitch = dragPending.current.y * sensitivity
      sp.rotation.y += dyaw
      sp.rotation.x = THREE.MathUtils.clamp(sp.rotation.x + dpitch, -1.1, 1.1)
      dragVelocity.current.x = THREE.MathUtils.lerp(dragVelocity.current.x, dyaw, 0.5)
      dragVelocity.current.y = THREE.MathUtils.lerp(dragVelocity.current.y, dpitch, 0.5)
      dragPending.current.x = 0
      dragPending.current.y = 0
    } else {
      sp.rotation.y += dt * 0.12
      // momentum: residual velocity from the drag decays back to idle
      if (Math.abs(dragVelocity.current.x) > 4e-5 || Math.abs(dragVelocity.current.y) > 4e-5) {
        sp.rotation.y += dragVelocity.current.x
        sp.rotation.x = THREE.MathUtils.clamp(sp.rotation.x + dragVelocity.current.y, -1.1, 1.1)
        dragVelocity.current.x *= 0.945
        dragVelocity.current.y *= 0.945
      } else {
        sp.rotation.x = THREE.MathUtils.lerp(sp.rotation.x, 0, dt * 0.6)
      }
    }

    // inner lattice rotates a touch faster = depth parallax
    const ng = nodesGroup.current!
    ng.rotation.y += dt * 0.05
    ng.rotation.x = THREE.MathUtils.lerp(ng.rotation.x, pointerNDC.y * 0.12, dt * 1.2)

    const og = orbitsGroup.current!
    og.rotation.y -= dt * 0.04
    og.rotation.x = THREE.MathUtils.lerp(og.rotation.x, pointerNDC.y * -0.08, dt * 1.0)

    if (wireShell.current) {
      wireShell.current.rotation.y -= dt * 0.03
      wireShell.current.rotation.x += dt * 0.015
    }

    /* ---- rings: spin + separate along their plane normals ---- */
    RINGS.forEach((ring, i) => {
      const spinG = ringSpins.current[i]
      const tiltGr = ringTilts.current[i]
      if (!spinG || !tiltGr) return
      spinG.rotation.z += dt * ring.speed * (1 + pulse * 2)
      // local Z is the ring's plane normal (torus is built in XY)
      tiltGr.position
        .set(0, 0, 1)
        .applyEuler(new THREE.Euler(...ring.tilt))
        .multiplyScalar(ring.sep * open)
      const rs = 1 + open * 0.12 + pulse * 0.06
      tiltGr.scale.setScalar(rs)
    })

    /* ---- panels: lift away radially, always facing the core ---- */
    PANELS.forEach((panel, i) => {
      const g = panelRefs.current[i]
      if (!g) return
      const dist = 2.3 + open * 1.45 + Math.sin(t * 0.8 + i * 1.7) * 0.07
      g.position.copy(panel.dir).multiplyScalar(dist)
      g.lookAt(0, 0, 0)
    })

    /* ---- mechanical fragments drift + spread ---- */
    const fr = fragments.current
    if (fr) {
      fragmentSeeds.forEach((seed, i) => {
        const dist = seed.baseR + open * 0.95 + Math.sin(t * seed.speed + seed.phase) * 0.09
        dummy.position.copy(seed.dir).multiplyScalar(dist)
        dummy.rotation.set(t * seed.speed * seed.spin.x, t * seed.speed * seed.spin.y, seed.phase)
        dummy.updateMatrix()
        fr.setMatrixAt(i, dummy.matrix)
      })
      fr.instanceMatrix.needsUpdate = true
    }

    /* ---- core pulse & mood ---- */
    const breathe = 1 + Math.sin(t * 1.6) * 0.035 + pulse * 0.28
    coreMesh.current?.scale.setScalar(breathe)
    const coreMat = coreMesh.current?.material as THREE.MeshStandardMaterial | undefined
    if (coreMat) {
      // half-strength emissive keeps the core a deep saturated glow, not white
      coreMat.emissive.copy(cfg.mood).multiplyScalar(0.5)
      coreMat.emissiveIntensity = 1.0 * cfg.glow + E * 0.7 + pulse * 2.2
    }
    if (coreLight.current) {
      coreLight.current.color.copy(cfg.mood)
      coreLight.current.intensity = 9 * cfg.glow + pulse * 26
    }
    if (halo.current) {
      halo.current.scale.setScalar(3.3 * breathe)
      const sm = halo.current.material as THREE.SpriteMaterial
      sm.color.copy(cfg.mood).multiplyScalar(0.85)
      sm.opacity = 0.15 * cfg.glow + E * 0.08 + pulse * 0.3
    }

    /* retint the family of materials with the section mood */
    ringMat.color.copy(cfg.mood)
    panelEdgeMat.color.copy(cfg.mood)
    linkMat.color.copy(cfg.mood)
    nodeMat.opacity = 0.35 + open * 0.5
    linkMat.opacity = 0.08 + open * 0.16
    shellMat.opacity = Math.max(0.015, 0.075 * (1 - open * 0.75))
    rimMat.color.copy(cfg.mood)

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
            <icosahedronGeometry args={[0.82, compact ? 3 : 5]} />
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

          {/* ---- data-node lattice around the core ---- */}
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
            <group
              key={i}
              rotation={ring.tilt as unknown as [number, number, number]}
              ref={(el) => {
                ringTilts.current[i] = el
              }}
            >
              <group
                ref={(el) => {
                  ringSpins.current[i] = el
                }}
              >
                <mesh>
                  <torusGeometry args={[ring.radius, ring.tube, 8, compact ? 64 : 128]} />
                  <primitive object={ringMat} attach="material" />
                </mesh>
                {Array.from({ length: ring.beads }, (_, b) => {
                  const a = (b / ring.beads) * Math.PI * 2
                  return (
                    <mesh
                      key={b}
                      position={[Math.cos(a) * ring.radius, Math.sin(a) * ring.radius, 0]}
                    >
                      <sphereGeometry args={[0.055, 12, 12]} />
                      <primitive object={beadMat} attach="material" />
                    </mesh>
                  )
                })}
              </group>
            </group>
          ))}

          {/* ---- mechanical fragments (instanced) ---- */}
          <instancedMesh ref={fragments} args={[undefined, undefined, FRAGMENT_COUNT]}>
            <octahedronGeometry args={[0.07, 0]} />
            <primitive object={fragMat} attach="material" />
          </instancedMesh>

          {/* ---- transparent shells ---- */}
          <mesh>
            <sphereGeometry args={[3.05, compact ? 32 : 48, compact ? 32 : 48]} />
            <primitive object={shellMat} attach="material" />
          </mesh>
          <mesh scale={1.02}>
            <sphereGeometry args={[3.05, 32, 32]} />
            <primitive object={rimMat} attach="material" />
          </mesh>
          <mesh ref={wireShell}>
            <icosahedronGeometry args={[3.0, 1]} />
            <meshBasicMaterial color="#8b5cf6" wireframe transparent opacity={0.045} depthWrite={false} />
          </mesh>
        </group>

        {/* ---- floating glass panels + HUD labels ---- */}
        <group>
          {PANELS.map((panel, i) => (
            <group
              key={i}
              ref={(el) => {
                panelRefs.current[i] = el
              }}
            >
              <mesh>
                <boxGeometry args={[panel.w, panel.h, 0.02]} />
                <primitive object={panelMat} attach="material" />
              </mesh>
              <lineSegments geometry={panelEdges[i]}>
                <primitive object={panelEdgeMat} attach="material" />
              </lineSegments>
              {panel.label && !compact && (
                <Html center style={{ pointerEvents: 'none' }} zIndexRange={[5, 0]}>
                  <div
                    className={`whitespace-nowrap border-l-2 border-cyan-300/80 bg-cyan-950/50 py-0.5 pr-2 pl-1.5 font-mono text-[9px] tracking-[0.25em] text-cyan-200 backdrop-blur-sm transition-all duration-500 ${
                      labelsOn ? 'translate-y-0 opacity-100' : 'translate-y-1.5 opacity-0'
                    }`}
                  >
                    {panel.label}
                  </div>
                </Html>
              )}
            </group>
          ))}
        </group>

        {/* ---- thin violet orbit lines with satellites ---- */}
        <group ref={orbitsGroup}>
          {[
            { s: 3.3, tilt: [0.4, 0, 0.2] },
            { s: 3.55, tilt: [-0.5, 0.6, 0] },
            { s: 3.8, tilt: [0.15, -0.4, -0.5] },
          ].map((orbit, i) => (
            <group key={i} rotation={orbit.tilt as [number, number, number]} scale={orbit.s}>
              <lineLoop geometry={orbitCircle}>
                <primitive object={orbitMat} attach="material" />
              </lineLoop>
              <mesh position={[1, 0, 0]} scale={1 / orbit.s}>
                <sphereGeometry args={[0.045, 10, 10]} />
                <primitive object={beadMat} attach="material" />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ---- halo glow (billboard) ---- */}
      <sprite ref={halo} scale={3.3}>
        <spriteMaterial
          map={haloTexture}
          color="#22d3ee"
          transparent
          opacity={0.22}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* ---- click burst particles ---- */}
      <points ref={burstPoints} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[burstPositions, 3]} />
        </bufferGeometry>
        <primitive object={burstMat} attach="material" />
      </points>

      {/* ---- invisible hover target ---- */}
      <mesh ref={hitSphere} visible={false}>
        <sphereGeometry args={[3.3, 12, 12]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  )
}
