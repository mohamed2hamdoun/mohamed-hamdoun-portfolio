import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import IdentityCore from './IdentityCore'
import Particles from './Particles'
import { pointerNDC } from './pointerState'
import { useSiteStore } from '../store/siteStore'

/** Slow parallax dolly easing the camera toward the cursor — settles down while a section panel is open. */
function CameraRig() {
  useFrame((state, delta) => {
    const focused = useSiteStore.getState().activeSection !== null
    const amount = focused ? 0.15 : 1
    const cam = state.camera
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, pointerNDC.x * 0.45 * amount, delta * 1.4)
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, pointerNDC.y * 0.3 * amount, delta * 1.4)
    cam.lookAt(0, 0, 0)
  })
  return null
}

/**
 * The fixed, full-page 3D stage. The canvas ignores pointer events so the
 * page stays fully usable — pointer position is mirrored into `pointerNDC`
 * from window listeners and the core raycasts against it for hover/click.
 */
export default function CoreScene() {
  const containerRef = useRef<HTMLDivElement>(null)

  const compact = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 768,
    [],
  )

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1
      pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  return (
    <div ref={containerRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={[1, compact ? 1.5 : 1.75]}
        camera={{ position: [0, 0, 10.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 6, 5]} intensity={0.6} color="#bfe8ff" />
          <pointLight position={[7, 4, 6]} intensity={36} color="#22d3ee" />
          <pointLight position={[-7, -3, -4]} intensity={28} color="#8b5cf6" />

          <IdentityCore compact={compact} containerRef={containerRef} />
          <Particles compact={compact} />
          <CameraRig />
        </Suspense>
      </Canvas>
    </div>
  )
}
