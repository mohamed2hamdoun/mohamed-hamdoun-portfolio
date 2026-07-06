import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

interface ParticlesProps {
  compact: boolean
}

/** Ambient drifting dust filling the space around the Identity Core. */
export default function Particles({ compact }: ParticlesProps) {
  const cloud = useRef<THREE.Points>(null)
  const count = compact ? 160 : 420

  const { positions, sprite } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // hollow sphere shell so dust doesn't crowd the core
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      ).normalize()
      const radius = 4.5 + Math.random() * 8
      positions[i * 3] = dir.x * radius
      positions[i * 3 + 1] = dir.y * radius * 0.7
      positions[i * 3 + 2] = dir.z * radius - 2
    }

    const size = 64
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.4, 'rgba(255,255,255,0.4)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)

    return { positions, sprite: new THREE.CanvasTexture(canvas) }
  }, [count])

  useFrame((state, delta) => {
    if (!cloud.current) return
    cloud.current.rotation.y += delta * 0.012
    cloud.current.position.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.35
  })

  return (
    <points ref={cloud}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        color="#67e8f9"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
