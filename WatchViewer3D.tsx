'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CameraControls, ContactShadows } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SceneCanvas } from './three/SceneCanvas'
import { Studio } from './three/Studio'
import { Watch3D, type WatchPart } from './three/Watch3D'
import type { Watch } from '@/lib/watches'
import { useIsMobile, useReducedMotion } from '@/lib/hooks'

type Spot = { part: WatchPart; label: string; pos: [number, number, number]; cam: [number, number, number]; target: [number, number, number] }

const SPOTS: Spot[] = [
  { part: 'bezel', label: 'Luneta', pos: [-1.35, 1.35, 0.5], cam: [-3.2, 4.2, 6], target: [-0.6, 0.6, 0.3] },
  { part: 'dial', label: 'Mostrador', pos: [-0.55, -0.75, 0.25], cam: [0.4, -0.6, 6.2], target: [0, 0, 0.1] },
  { part: 'crystal', label: 'Vidro', pos: [0.55, 0.95, 0.5], cam: [2.5, 2.6, 6.5], target: [0.3, 0.3, 0.3] },
  { part: 'crown', label: 'Coroa', pos: [2.38, 0, -0.1], cam: [7, 0.8, 2.2], target: [1.8, 0, -0.1] },
  { part: 'case', label: 'Caixa', pos: [-1.98, 0.2, -0.15], cam: [-7.2, 1.5, 2.5], target: [-0.6, 0, -0.2] },
  { part: 'bracelet', label: 'Pulseira', pos: [0, -3.05, -0.7], cam: [3, -7.5, 4.5], target: [0, -2.4, -0.8] },
]

function info(watch: Watch, part: WatchPart): { title: string; text: string } {
  const spec = (l: string) => watch.specs.find((s) => s.label === l)?.value ?? ''
  const hasDate = watch.variants.some((v) => v.look.date)
  switch (part) {
    case 'bezel':
      return { title: 'Luneta', text: spec('Luneta') + '.' }
    case 'dial':
      return {
        title: 'Mostrador',
        text: watch.variants.some((v) => v.look.chrono)
          ? 'Três contadores do cronógrafo: segundos contínuos, 30 minutos e 12 horas.'
          : 'Índices aplicados e ponteiros com material luminescente, para leitura no escuro.',
      }
    case 'crystal':
      return { title: 'Vidro de safira', text: hasDate ? 'Vidro de safira resistente a riscos. A lente Cyclope amplia a data 2,5 vezes.' : 'Vidro de safira resistente a riscos.' }
    case 'crown':
      return { title: 'Coroa rosqueada', text: 'A coroa se rosqueia contra a caixa, como em todo relógio Oyster. É parte do sistema que garante a estanqueidade.' }
    case 'case':
      return { title: 'Caixa Oyster', text: `${spec('Caixa')}. Estanque a ${spec('Estanqueidade')}.` }
    case 'bracelet':
      return { title: 'Pulseira', text: spec('Pulseira') + '.' }
  }
}

/** Projeta as posições 3D dos pontos e move os botões (DOM comum, fora do canvas). */
function PinProjector({ pins }: { pins: RefObject<(HTMLButtonElement | null)[]> }) {
  const v = useRef(new THREE.Vector3())
  useFrame(({ camera, size }) => {
    SPOTS.forEach((s, i) => {
      const el = pins.current?.[i]
      if (!el) return
      v.current.set(...s.pos).project(camera)
      const x = (v.current.x * 0.5 + 0.5) * size.width
      const y = (-v.current.y * 0.5 + 0.5) * size.height
      const inside = v.current.z < 1 && x > 0 && x < size.width && y > 0 && y < size.height
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`
      el.style.visibility = inside ? 'visible' : 'hidden'
    })
  })
  return null
}

function Scene({
  watch,
  variant,
  active,
  setActive,
  mobile,
  reduce,
  controls,
  pins,
}: {
  controls: RefObject<CameraControls | null>
  pins: RefObject<(HTMLButtonElement | null)[]>
  watch: Watch
  variant: number
  active: WatchPart | null
  setActive: (p: WatchPart | null) => void
  mobile: boolean
  reduce: boolean
}) {
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const s = SPOTS.find((x) => x.part === active)
    const scale = mobile ? 1.45 : 1
    if (s) c.setLookAt(s.cam[0] * scale, s.cam[1] * scale, s.cam[2] * scale, ...s.target, !reduce)
    else c.setLookAt(5.6 * scale, 2.6 * scale, 12 * scale, 0, -0.2, 0, !reduce)
  }, [active, mobile, reduce, controls])

  useEffect(() => {
    const c = controls.current
    if (!c) return
    // a roda do mouse fica com a página (sem prender a rolagem); zoom pelos botões ou pinça
    c.mouseButtons.wheel = 0
  }, [controls])

  return (
    <>
      <Studio />
      <CameraControls
        ref={controls}
        minDistance={4}
        maxDistance={18}
        smoothTime={0.6}
        truckSpeed={0}
        dollySpeed={0.6}
      />
      <group onPointerMissed={() => setActive(null)}>
        <Watch3D look={watch.variants[variant].look} onPart={(p) => setActive(p)} />
      </group>
      <ContactShadows position={[0, -4.6, -2]} opacity={0.5} scale={14} blur={2.6} far={6} />
      <PinProjector pins={pins} />
    </>
  )
}

export function WatchViewer3D({
  watch,
  variant = 0,
  className = '',
}: {
  watch: Watch
  variant?: number
  className?: string
}) {
  const [active, setActive] = useState<WatchPart | null>(null)
  const mobile = useIsMobile()
  const reduce = useReducedMotion()
  const detail = active ? info(watch, active) : null
  const controls = useRef<CameraControls>(null)
  const pins = useRef<(HTMLButtonElement | null)[]>([])
  const zoom = (d: number) => controls.current?.dolly(d, !reduce)

  useEffect(() => setActive(null), [watch.slug])

  return (
    <div className={`relative ${className}`} data-cursor="grab">
      <SceneCanvas
        className="absolute inset-0"
        camera={{ position: [5.6, 2.6, 12], fov: 32 }}
        staticImage={{ src: `/renders/${watch.slug}-${variant}-front.png`, alt: `${watch.name}, renderização 3D` }}
        shadows
      >
        <Scene watch={watch} variant={variant} active={active} setActive={setActive} mobile={mobile} reduce={reduce} controls={controls} pins={pins} />
      </SceneCanvas>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {SPOTS.map((s, i) => (
          <button
            key={s.part}
            ref={(el) => void (pins.current[i] = el)}
            type="button"
            onClick={() => setActive(active === s.part ? null : s.part)}
            aria-pressed={active === s.part}
            aria-label={`Detalhe: ${s.label}`}
            style={{ visibility: 'hidden' }}
            className="group pointer-events-auto absolute top-0 left-0 flex h-11 w-11 items-center justify-center"
          >
            <span className={`absolute h-7 w-7 rounded-full border transition-all duration-500 ${active === s.part ? 'scale-110 border-gold bg-gold/25' : 'border-paper/60 bg-ink/45 backdrop-blur-sm group-hover:border-gold'}`} />
            <span className={`relative h-1.5 w-1.5 rounded-full ${active === s.part ? 'bg-gold' : 'bg-paper'}`} />
            {!reduce && active !== s.part && <span className="absolute h-7 w-7 animate-ping rounded-full border border-paper/25 [animation-duration:3s]" />}
          </button>
        ))}
      </div>

      <div className="absolute top-4 right-4 flex flex-col border border-white/10 bg-ink/50 backdrop-blur-md md:top-6 md:right-6">
        <button type="button" aria-label="Aproximar" onClick={() => zoom(2)} className="h-11 w-11 font-mono text-lg text-paper/80 transition-colors hover:bg-paper hover:text-ink">+</button>
        <span className="h-px bg-white/10" />
        <button type="button" aria-label="Afastar" onClick={() => zoom(-2)} className="h-11 w-11 font-mono text-lg text-paper/80 transition-colors hover:bg-paper hover:text-ink">−</button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 p-4 md:p-6">
        <AnimatePresence mode="wait">
          {detail ? (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.45 }}
              role="status"
              className="pointer-events-auto max-w-sm border-l border-gold bg-ink/70 py-4 pr-5 pl-5 backdrop-blur-md"
            >
              <p className="eyebrow">{detail.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-paper/85">{detail.text}</p>
              <button type="button" onClick={() => setActive(null)} className="link-draw mt-3 font-mono text-[10.5px] tracking-[0.18em] text-paper/60 uppercase hover:text-paper">
                Voltar à vista geral
              </button>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-mono text-[10.5px] tracking-[0.18em] text-paper/50 uppercase"
            >
              Arraste para girar · use + e − ou pince para aproximar · toque nos pontos
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
