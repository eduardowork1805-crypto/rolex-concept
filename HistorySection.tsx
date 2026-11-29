'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { timeline } from '@/lib/watches'
import { MaskReveal } from './Reveal'

export function HistorySection() {
  const list = useRef<HTMLOListElement>(null)
  const band = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 70%', 'end 60%'] })
  const { scrollYProgress: bandP } = useScroll({ target: band, offset: ['start end', 'end start'] })
  const imgY = useTransform(bandP, [0, 1], ['-8%', '8%'])
  const imgScale = useTransform(bandP, [0, 0.5, 1], [1.12, 1.02, 1.12])

  useEffect(() => {
    const items = list.current?.querySelectorAll('li')
    if (!items) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    items.forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])

  return (
    <section id="historia" aria-labelledby="his-title" className="relative bg-paper text-ink">
      {/* faixa editorial em tela cheia: o momento da seção */}
      <div ref={band} className="relative h-[100svh] min-h-[560px] overflow-hidden bg-ink text-paper">
        <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0">
          <Image src="/renders/submariner-0-side.png" alt="" fill sizes="100vw" className="object-contain object-right opacity-70 md:object-[85%_50%]" />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
        <div className="container-x relative flex h-full flex-col justify-end pb-[12svh]">
          <p className="eyebrow">História · Londres e Genebra</p>
          <h2 id="his-title" className="display mt-6 text-[clamp(44px,8vw,132px)]">
            <MaskReveal>Desde 1905,</MaskReveal>
            <MaskReveal delay={0.1}>
              <span className="text-gold">medindo o tempo</span>
            </MaskReveal>
          </h2>
          <p className="mt-8 max-w-[48ch] text-[16px] leading-relaxed text-paper/70">
            Hans Wilsdorf queria um relógio de pulso tão preciso quanto um de bolso, e que aguentasse água, poeira e choque. Quase tudo o que
            a marca fez depois partiu dessa ideia.
          </p>
        </div>
      </div>

      <div className="container-x grid gap-12 py-28 md:grid-cols-[1fr_1.1fr] md:gap-20 md:py-36">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="font-mono text-[11px] tracking-[0.22em] text-gold-soft uppercase">Linha do tempo</p>
          <div className="relative mt-6 h-[1.05em] overflow-hidden font-display text-[clamp(84px,13vw,210px)] leading-none tracking-[-0.01em]" aria-hidden>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={timeline[active].year}
                className="absolute inset-0 block tabular-nums"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }}
              >
                {timeline[active].year}
              </motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-ink/60">
            De uma distribuidora em Londres às caixas estanques e à descida de 10.916 metros na Fossa das Marianas.
          </p>
        </div>

        <ol ref={list} className="relative">
          <span aria-hidden className="absolute top-0 bottom-0 left-0 w-px bg-ink/10" />
          <motion.span aria-hidden style={{ scaleY: scrollYProgress }} className="absolute top-0 bottom-0 left-0 w-px origin-top bg-gold-soft" />
          {timeline.map((t, i) => (
            <li key={t.year} data-i={i} className="relative py-9 pl-10 first:pt-0 last:pb-0">
              <span aria-hidden className={`absolute top-[2.75rem] -left-[4px] h-[9px] w-[9px] rotate-45 border transition-colors duration-500 first:top-2 ${i <= active ? 'border-gold-soft bg-gold-soft' : 'border-ink/25 bg-paper'}`} />
              <p className="font-mono text-[11px] tracking-[0.2em] text-gold-soft">{t.year}</p>
              <h3 className="mt-2 font-display text-[clamp(24px,2.2vw,32px)] tracking-[0.04em] uppercase">{t.title}</h3>
              <p className="mt-2 max-w-[44ch] text-[15px] leading-relaxed text-ink/65">{t.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
