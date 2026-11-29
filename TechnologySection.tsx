'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useReducedMotion } from '@/lib/hooks'

// arredonda para o SVG do servidor e do cliente serem idênticos
const f = (n: number) => Math.round(n * 100) / 100

function gearPath(cx: number, cy: number, r: number, teeth: number) {
  const pts: string[] = []
  const t = r * 0.1
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2
    const rr = i % 4 === 1 || i % 4 === 2 ? r + t : r
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

function Counter({ to, decimals = 0, prefix = '', suffix = '', run }: { to: number; decimals?: number; prefix?: string; suffix?: string; run: boolean }) {
  const [v, setV] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!run) return
    if (reduce) return setV(to)
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 1800)
      setV(to * (1 - Math.pow(1 - k, 4)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [run, to, reduce])
  return (
    <span className="tabular-nums">
      {prefix}
      {v.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

const STATS = [
  { k: 'precisao', label: 'Precisão após encaixe', node: (run: boolean) => <>−2/+<Counter to={2} run={run} /> s</>, note: 'por dia, Superlative Chronometer', at: [120, 110] },
  { k: 'reserva', label: 'Reserva de marcha', node: (run: boolean) => <Counter to={70} suffix=" h" run={run} />, note: 'calibres 3230, 3235 e 3285', at: [880, 110] },
  { k: 'freq', label: 'Frequência do balanço', node: (run: boolean) => <Counter to={28800} run={run} />, note: 'alternâncias por hora, 4 Hz', at: [120, 490] },
  { k: 'agua', label: 'Estanqueidade Submariner', node: (run: boolean) => <Counter to={300} suffix=" m" run={run} />, note: 'caixa Oyster, coroa Triplock', at: [880, 490] },
] as const

const MATERIALS = [
  { name: 'Oystersteel', text: 'Aço da família 904L, usado nas caixas e pulseiras de aço. Resiste bem à corrosão.' },
  { name: 'Cerachrom', text: 'Inserto de luneta em cerâmica: duro, resistente a riscos, e a cor não desbota com o sol.' },
  { name: 'Parachrom', text: 'Espiral do balanço em liga paramagnética, pouco sensível a campos magnéticos e a variações de temperatura.' },
  { name: 'Chronergy', text: 'Escapamento patenteado em níquel-fósforo, mais eficiente em energia e insensível a campos magnéticos.' },
]

export function TechnologySection() {
  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box, { once: true, margin: '-15% 0px' })
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const anim = !paused && !reduce

  return (
    <section id="tecnologia" aria-labelledby="tec-title" className="relative overflow-hidden bg-ink py-28 md:py-36">
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Tecnologia</p>
            <h2 id="tec-title" className="display mt-5 max-w-[12ch] text-[clamp(38px,5.2vw,80px)]">
              The art of <span className="text-gold">precision</span>
            </h2>
          </div>
          <p className="max-w-[44ch] text-[15.5px] leading-relaxed text-paper/65">
            O coração de cada relógio é um oscilador: o balanço vai e volta num ritmo fixo, e o escapamento conta cada batida. Estes são os
            números que a marca publica para os calibres atuais.
          </p>
        </div>

        <div ref={box} className="relative mt-16 md:mt-20">
          {/* diagrama técnico (desktop/tablet) */}
          <svg viewBox="0 0 1000 600" className="hidden w-full md:block" role="img" aria-label="Diagrama do oscilador ligado aos quatro números de precisão">
            <defs>
              <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#c9aa6b" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#c9aa6b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="500" cy="300" r="250" fill="url(#glow)" />
            {/* linhas de conexão com pulso correndo */}
            {STATS.map((s, i) => {
              const [x, y] = s.at
              const d = `M500,300 L${x < 500 ? 330 : 670},${y < 300 ? 200 : 400} L${x < 500 ? x + 120 : x - 120},${y}`
              return (
                <g key={s.k}>
                  <motion.path
                    d={d}
                    fill="none"
                    stroke="rgba(201,170,107,.35)"
                    strokeWidth="1"
                    initial={{ pathLength: 0 }}
                    animate={inView ? { pathLength: 1 } : {}}
                    transition={{ duration: 1.4, delay: 0.3 + i * 0.15, ease: [0.2, 0.7, 0.1, 1] }}
                  />
                  {anim && (
                    <path d={d} fill="none" stroke="#e9dcc0" strokeWidth="1.4" strokeDasharray="6 600" className="animate-[pulse-line_3.2s_linear_infinite]" style={{ animationDelay: `${i * 0.8}s` }} />
                  )}
                  <circle cx={x < 500 ? x + 120 : x - 120} cy={y} r="3" fill="#c9aa6b" />
                </g>
              )
            })}
            {/* anéis graduados */}
            <circle cx="500" cy="300" r="170" fill="none" stroke="rgba(238,235,227,.12)" />
            <circle cx="500" cy="300" r="150" fill="none" stroke="rgba(238,235,227,.08)" strokeDasharray="2 6" />
            {Array.from({ length: 120 }, (_, i) => {
              const a = (i / 120) * Math.PI * 2
              const r1 = 170
              const r2 = i % 10 === 0 ? 182 : 176
              return <line key={i} x1={f(500 + Math.cos(a) * r1)} y1={f(300 + Math.sin(a) * r1)} x2={f(500 + Math.cos(a) * r2)} y2={f(300 + Math.sin(a) * r2)} stroke="rgba(238,235,227,.25)" strokeWidth={i % 10 === 0 ? 1.2 : 0.6} />
            })}
            {/* engrenagens */}
            <g className={anim ? 'animate-[spin_40s_linear_infinite]' : ''} style={{ transformOrigin: '440px 260px', transformBox: 'view-box' }}>
              <path d={gearPath(440, 260, 70, 40)} fill="none" stroke="#c9aa6b" strokeWidth="1.2" />
              <circle cx="440" cy="260" r="10" fill="none" stroke="#c9aa6b" />
              {[0, 1, 2, 3].map((k) => (
                <line key={k} x1="440" y1="260" x2={f(440 + Math.cos((k * Math.PI) / 2) * 60)} y2={f(260 + Math.sin((k * Math.PI) / 2) * 60)} stroke="rgba(201,170,107,.5)" />
              ))}
            </g>
            <g className={anim ? 'animate-[spin_16s_linear_infinite_reverse]' : ''} style={{ transformOrigin: '540px 345px', transformBox: 'view-box' }}>
              <path d={gearPath(540, 345, 38, 22)} fill="none" stroke="rgba(238,235,227,.7)" strokeWidth="1" />
              <circle cx="540" cy="345" r="6" fill="none" stroke="rgba(238,235,227,.7)" />
            </g>
            {/* balanço oscilando */}
            <g className={anim ? 'animate-[balance_0.5s_ease-in-out_infinite_alternate]' : ''} style={{ transformOrigin: '575px 250px', transformBox: 'view-box' }}>
              <circle cx="575" cy="250" r="44" fill="none" stroke="#7fa4ff" strokeOpacity=".8" strokeWidth="1.4" />
              <line x1="531" y1="250" x2="619" y2="250" stroke="#7fa4ff" strokeOpacity=".6" />
              <line x1="575" y1="206" x2="575" y2="294" stroke="#7fa4ff" strokeOpacity=".6" />
              <path
                d={Array.from({ length: 160 }, (_, i) => {
                  const a = (i / 160) * Math.PI * 2 * 7
                  const r = 4 + (i / 160) * 30
                  return `${i ? 'L' : 'M'}${(575 + Math.cos(a) * r).toFixed(1)},${(250 + Math.sin(a) * r).toFixed(1)}`
                }).join('')}
                fill="none"
                stroke="#7fa4ff"
                strokeOpacity=".45"
                strokeWidth=".7"
              />
            </g>
            <text x="500" y="520" textAnchor="middle" fill="rgba(238,235,227,.4)" fontFamily="var(--font-mono-jb)" fontSize="11" letterSpacing="3">
              OSCILADOR · BALANÇO + ESPIRAL PARACHROM
            </text>
          </svg>

          {/* números: sobre o diagrama em telas largas, em grade no celular */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:absolute md:inset-0 md:block">
            {STATS.map((s) => (
              <div
                key={s.k}
                className="md:absolute md:w-[22%] md:-translate-y-1/2"
                style={{ left: undefined }}
                data-pos={s.at.join(',')}
              >
                <p className="font-mono text-[10.5px] tracking-[0.18em] text-gold uppercase">{s.label}</p>
                <p className="display mt-2 text-[clamp(32px,3.6vw,56px)] tracking-[0.02em] normal-case">{s.node(inView)}</p>
                <p className="mt-1 text-[13px] text-paper/55">{s.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 grid gap-px border-t border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {MATERIALS.map((m, i) => (
            <motion.div
              key={m.name}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.8 }}
              className="bg-ink pt-8 pr-6 pb-2"
            >
              <p className="font-display text-[22px] tracking-[0.06em] uppercase">{m.name}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-paper/60">{m.text}</p>
            </motion.div>
          ))}
        </div>

        {!reduce && (
          <button type="button" onClick={() => setPaused((p) => !p)} className="link-draw mt-10 font-mono text-[10.5px] tracking-[0.18em] text-paper/50 uppercase hover:text-paper" aria-pressed={paused}>
            {paused ? 'Retomar animação do diagrama' : 'Pausar animação do diagrama'}
          </button>
        )}
      </div>
      <style>{`
        @keyframes pulse-line { from { stroke-dashoffset: 606 } to { stroke-dashoffset: 0 } }
        @keyframes balance { from { transform: rotate(-110deg) } to { transform: rotate(110deg) } }
        @media (min-width: 768px) {
          [data-pos="120,110"] { left: 0; top: 18%; }
          [data-pos="880,110"] { right: 0; top: 18%; text-align: right; }
          [data-pos="120,490"] { left: 0; top: 82%; }
          [data-pos="880,490"] { right: 0; top: 82%; text-align: right; }
        }
      `}</style>
    </section>
  )
}
