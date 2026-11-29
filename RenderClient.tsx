'use client'

// Rota interna usada só para gerar as renderizações estáticas (cards, galeria e fallback).
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useState } from 'react'
import { Studio } from '@/components/three/Studio'
import { Watch3D } from '@/components/three/Watch3D'
import { watches } from '@/lib/watches'
import { Mechanism } from '@/components/three/MechanismParts'

const ANGLES: Record<string, { pos: [number, number, number]; rot: [number, number, number] }> = {
  front: { pos: [0, 0.2, 13], rot: [0.12, -0.35, 0] },
  three: { pos: [0, 0.2, 13], rot: [0.35, -0.9, 0.15] },
  side: { pos: [0, 0.2, 12], rot: [0.32, -1.12, 0.25] },
  top: { pos: [0, 0.2, 10.5], rot: [0.22, -0.12, 0] },
  mech: { pos: [0, 2.6, 17], rot: [0.3, 1.12, 0] },
}

export function RenderClient() {
  const [p, setP] = useState<{ slug: string; v: number; a: string } | null>(null)
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    setP({ slug: q.get('slug') ?? 'submariner', v: Number(q.get('v') ?? 0), a: q.get('a') ?? 'front' })
  }, [])
  if (!p) return null
  const w = watches.find((x) => x.slug === p.slug)!
  const a = ANGLES[p.a]
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'transparent', zIndex: 200 }}>
      <Canvas
        gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }}
        dpr={2}
        camera={{ position: a.pos, fov: p.a === 'mech' ? 34 : 30 }}
        onCreated={({ camera }) => (p.a === 'mech' && camera.lookAt(0, 0, 0), setTimeout(() => ((window as unknown as { __ready: boolean }).__ready = true), 2500))}
      >
        <Suspense fallback={null}>
          <Studio />
          {p.a === 'mech' ? (
            <group rotation={a.rot}>
              <Mechanism progress={{ current: 0 }} reduce from={{ rot: [0, 0, 0], scale: 0.62 }} to={{ rot: [0, 0, 0], scale: 0.62 }} />
            </group>
          ) : (
            <group rotation={a.rot}>
              <Watch3D look={w.variants[p.v].look} frozenTime={{ h: 10, m: 9, s: 36 }} />
            </group>
          )}
        </Suspense>
      </Canvas>
    </div>
  )
}
