'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles, SpotLight } from '@react-three/drei'
import * as THREE from 'three'
import { SceneCanvas } from './three/SceneCanvas'
import { Studio } from './three/Studio'
import { Watch3D } from './three/Watch3D'
import { watches } from '@/lib/watches'
import { useIsMobile, useReducedMotion } from '@/lib/hooks'

const sub = watches[0]
const ease = [0.2, 0.7, 0.1, 1] as const

function HeroScene({ mobile, reduce }: { mobile: boolean; reduce: boolean }) {
  const group = useRef<THREE.Group>(null)
  const { camera, pointer } = useThree()
  const t0 = useRef<number | null>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (t0.current === null) t0.current = t
    const k = reduce ? 1 : Math.min(1, (t - t0.current) / 4.2)
    const e = 1 - Math.pow(1 - k, 4) // ease-out na entrada
    // câmera: aproximação cinematográfica + leve paralaxe do ponteiro
    const baseZ = mobile ? 27 : 19
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.6, 0.03)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.4 + pointer.y * 0.4, 0.03)
    camera.position.z = THREE.MathUtils.lerp(34, baseZ, e)
    camera.lookAt(mobile ? 0 : 0.6, mobile ? 0.4 : 0, 0)
    if (group.current) {
      group.current.rotation.y = -0.55 + (reduce ? 0 : Math.sin(t * 0.18) * 0.28) + (1 - e) * 1.4
      group.current.rotation.x = 0.18 + (reduce ? 0 : Math.sin(t * 0.13) * 0.05)
      const s = THREE.MathUtils.lerp(0.82, 1, e)
      group.current.scale.setScalar(s)
    }
  })

  return (
    <>
      <fog attach="fog" args={['#060707', 16, 40]} />
      <Studio />
      <SpotLight
        position={[mobile ? 0 : 3, 9, 2]}
        angle={0.38}
        penumbra={1}
        intensity={30}
        distance={18}
        attenuation={11}
        anglePower={4}
        opacity={0.55}
        color="#e9dcc0"
        volumetric
      />
      <Float speed={reduce ? 0 : 1.1} rotationIntensity={0.15} floatIntensity={0.5}>
        <group ref={group} position={mobile ? [0, 4.6, 0] : [4.4, 0, 0]}>
          <Watch3D look={sub.variants[0].look} />
        </group>
      </Float>
      <Sparkles count={mobile ? 40 : 90} scale={[16, 10, 8]} size={1.6} speed={reduce ? 0 : 0.18} opacity={0.5} color="#d9c391" />
    </>
  )
}

export function Hero() {
  const mobile = useIsMobile()
  const reduce = useReducedMotion()
  const lines = ['Precision.', 'Perfection.', 'Eternity.']

  return (
    <section id="inicio" aria-labelledby="hero-title" className="grain relative h-[100svh] min-h-[640px] overflow-hidden bg-ink">
      {/* luz de fundo verde profunda */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_70%_45%,#0f3326_0%,#08130f_45%,#060707_75%)]" />
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.4, ease }}
        className="absolute inset-0"
      >
        <SceneCanvas
          className="absolute inset-0"
          camera={{ position: [0, 0.4, 34], fov: 30 }}
          staticImage={{ src: '/renders/submariner-0-front.png', alt: '' }}
          shadows
        >
          <HeroScene mobile={mobile} reduce={reduce} />
        </SceneCanvas>
      </motion.div>

      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-ink via-ink/85 to-transparent md:hidden" />
      <div className="relative z-10 flex h-full items-end pb-[max(10svh,72px)] md:items-center md:pb-0">
        <div className="container-x">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.2, ease }}
            className="eyebrow mb-6 md:mb-8"
          >
            {sub.name} {sub.reference} · 41 mm · 300 m
          </motion.p>
          <h1 id="hero-title" className="display text-[clamp(36px,8.4vw,132px)] text-paper">
            {lines.map((l, i) => (
              <span key={l} className="-mt-[0.18em] block overflow-hidden pt-[0.18em] pb-[0.04em]">
                <motion.span
                  className={`block ${i === 2 ? 'text-gold' : ''}`}
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.4, delay: 0.9 + i * 0.16, ease }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.6, ease }}
            className="mt-6 max-w-[42ch] text-[clamp(15px,1.25vw,18px)] leading-relaxed text-paper/70 md:mt-8"
          >
            Uma obra-prima da engenharia suíça. Criada para transcender o tempo.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.8, ease }}
            className="mt-8 flex flex-col gap-3 sm:flex-row md:mt-10"
          >
            <Link href="/#colecao" className="btn btn-primary">
              Explorar coleção <span className="arrow">→</span>
            </Link>
            <Link href="/#historia" className="btn btn-ghost">
              Descobrir a marca
            </Link>
          </motion.div>
        </div>
      </div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6, duration: 1 }}
        className="absolute right-[var(--gutter)] bottom-8 z-10 hidden items-center gap-4 md:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.25em] text-paper/50 uppercase">Calibre 3230 · 70 h de reserva de marcha</span>
        <span className="relative block h-12 w-px overflow-hidden bg-white/10">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[drop_2.4s_cubic-bezier(.7,0,.2,1)_infinite] bg-gold" />
        </span>
      </motion.div>
      <style>{`@keyframes drop{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
    </section>
  )
}
