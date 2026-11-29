'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useThree } from '@react-three/fiber'
import { SceneCanvas } from './three/SceneCanvas'
import { Studio } from './three/Studio'
import { Mechanism } from './three/MechanismParts'
import { useIsMobile, useReducedMotion } from '@/lib/hooks'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  { n: '01', title: 'Rotor Perpetual', text: 'Semicírculo que gira livre com o movimento do pulso e dá corda na mola principal.' },
  { n: '02', title: 'Tambor', text: 'Guarda a mola principal. No calibre 3230 ela sustenta cerca de 70 horas de funcionamento.' },
  { n: '03', title: 'Trem de engrenagens', text: 'Leva a energia do tambor até o escapamento, reduzindo a força e controlando a velocidade.' },
  { n: '04', title: 'Escapamento e balanço', text: 'Libera a energia em impulsos iguais. O balanço oscila 28.800 vezes por hora (4 Hz).' },
  { n: '05', title: 'Caixa Oyster', text: 'Fundo, caixa, coroa e vidro de safira fecham o movimento de forma estanque.' },
]

function CameraRig({ mobile }: { mobile: boolean }) {
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    if (mobile) camera.position.set(0, 0, 22)
    else camera.position.set(0, 2.6, 17)
    camera.lookAt(0, 0, 0)
  }, [mobile, camera])
  return null
}

export function MechanismAnimation() {
  const pin = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [step, setStep] = useState(0)
  const bar = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const mobile = useIsMobile()

  useEffect(() => {
    if (reduce || !pin.current) {
      progress.current = 0.0
      return
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: pin.current,
        start: 'top top',
        end: '+=260%',
        pin: true,
        scrub: 0.8,
        onUpdate: (self) => {
          progress.current = self.progress
          setStep(Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length)))
          if (bar.current) bar.current.style.transform = `scaleY(${self.progress})`
        },
      })
    }, pin)
    return () => ctx.revert()
  }, [reduce])

  return (
    <section id="mecanismo" aria-labelledby="mec-title" className="relative bg-graphite">
     <div>
     <div ref={pin} className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_65%_50%,#1b2023_0%,#111315_55%,#0a0b0c_100%)]" />
      {/* grade técnica */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(var(--paper)_1px,transparent_1px),linear-gradient(90deg,var(--paper)_1px,transparent_1px)] [background-size:80px_80px]"
      />
      <SceneCanvas
        className="absolute inset-0 md:left-[30%]"
        camera={{ position: [0, 2.6, 17], fov: 34 }}
        staticImage={{ src: '/renders/mechanism.png', alt: 'Vista explodida de um movimento automático' }}
      >
        <CameraRig mobile={mobile} />
        <Studio warm />
        <group position={mobile ? [0, 0.9, 0] : [0.9, -0.3, 0]}>
          <Mechanism
            progress={progress}
            reduce={reduce}
            showLabels={!mobile}
            from={mobile ? { rot: [-1.2, 0, 0.3], scale: 0.4 } : { rot: [0.3, 1.12, 0], scale: 0.6 }}
            to={mobile ? { rot: [-0.25, 0.3, 0.1], scale: 1.05 } : { rot: [0.12, 0.42, 0], scale: 1.45 }}
          />
        </group>
      </SceneCanvas>

      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between py-24 md:py-28">
        <div className="container-x max-md:-mt-24 max-md:bg-gradient-to-b max-md:from-graphite max-md:via-graphite/90 max-md:to-transparent max-md:pt-24 max-md:pb-10">
          <p className="eyebrow">Mecanismo · vista explodida</p>
          <h2 id="mec-title" className="display mt-5 max-w-[11ch] text-[clamp(38px,5.6vw,88px)]">
            Engineered to perfection
          </h2>
        </div>
        <div className="container-x max-md:-mb-24 max-md:bg-gradient-to-t max-md:from-graphite max-md:via-graphite/90 max-md:to-transparent max-md:pt-12 max-md:pb-24">
          <div className="flex max-w-[400px] gap-6">
            <span aria-hidden className="relative block w-px shrink-0 bg-white/10">
              <span ref={bar} className="absolute inset-0 origin-top scale-y-0 bg-gold" />
            </span>
            <ol className="space-y-3" aria-label="Etapas da montagem">
              {STEPS.map((s, i) => (
                <li key={s.n} className={`transition-all duration-700 ${reduce || i === step ? 'opacity-100' : 'opacity-35 max-md:hidden'}`}>
                  <p className="flex items-baseline gap-3">
                    <span className="font-mono text-[10.5px] text-gold">{s.n}</span>
                    <span className="font-display text-[19px] tracking-[0.06em] uppercase">{s.title}</span>
                  </p>
                  <p
                    className={`overflow-hidden text-[14px] leading-relaxed text-paper/70 transition-all duration-700 ${reduce || i === step ? 'mt-1 max-h-24' : 'max-h-0'}`}
                  >
                    {s.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
     </div>
     </div>
    </section>
  )
}
