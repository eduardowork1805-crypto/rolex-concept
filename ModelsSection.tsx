'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { watches } from '@/lib/watches'
import { WatchViewer3D } from './WatchViewer3D'

export function ModelsSection() {
  const [i, setI] = useState(0)
  const w = watches[i]
  return (
    <section id="modelos" aria-labelledby="mod-title" className="relative overflow-hidden bg-green py-24 md:py-28">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_65%_50%,#174634_0%,#0b2b21_55%,#071a14_100%)]" />
      <div className="container-x relative grid gap-10 lg:grid-cols-[minmax(260px,340px)_1fr] lg:gap-16">
        <div className="flex flex-col">
          <p className="eyebrow">Modelos em 3D</p>
          <h2 id="mod-title" className="display mt-5 text-[clamp(34px,4.2vw,64px)]">
            Gire, aproxime, examine
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-paper/70">
            Escolha um modelo. Os pontos sobre o relógio abrem os detalhes de luneta, mostrador, vidro, coroa, caixa e pulseira.
          </p>
          <div role="tablist" aria-label="Escolher modelo" className="mt-10 border-t border-white/10">
            {watches.map((m, k) => (
              <button
                key={m.slug}
                role="tab"
                aria-selected={k === i}
                onClick={() => setI(k)}
                className={`group flex w-full items-baseline justify-between border-b border-white/10 py-4 text-left transition-colors ${k === i ? 'text-paper' : 'text-paper/50 hover:text-paper/85'}`}
              >
                <span className="flex items-baseline gap-4">
                  <span className={`font-mono text-[10px] ${k === i ? 'text-gold' : 'text-paper/40'}`}>0{k + 1}</span>
                  <span className="font-display text-[19px] tracking-[0.06em] uppercase">{m.name}</span>
                </span>
                <span className="font-mono text-[10px] tracking-[0.15em]">{m.reference}</span>
              </button>
            ))}
          </div>
          <Link href={`/modelos/${w.slug}`} className="btn btn-primary mt-10 self-start">
            Ver o {w.name} <span className="arrow">→</span>
          </Link>
        </div>
        <div className="relative">
          <WatchViewer3D watch={w} className="h-[68svh] min-h-[460px] lg:h-[78svh]" />
          <AnimatePresence mode="wait">
            <motion.div
              key={w.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="pointer-events-none absolute top-4 left-4 md:top-6 md:left-6"
            >
              <p className="font-mono text-[10.5px] tracking-[0.2em] text-gold uppercase">Ref. {w.reference}</p>
              <p className="mt-1 font-mono text-[10.5px] tracking-[0.2em] text-paper/60 uppercase">{w.specs[0].value}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
