'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import type { Watch } from '@/lib/watches'

export function WatchCard({ watch, index }: { watch: Watch; index: number }) {
  const card = useRef<HTMLAnchorElement>(null)

  const move = (e: React.PointerEvent) => {
    const el = card.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`)
    el.style.setProperty('--lx', `${x * 100}%`)
    el.style.setProperty('--ly', `${y * 100}%`)
  }
  const leave = () => {
    const el = card.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  return (
    <Link
      ref={card}
      href={`/modelos/${watch.slug}`}
      onPointerMove={move}
      onPointerLeave={leave}
      className="group relative block [perspective:1200px] focus-visible:outline-offset-8"
      aria-label={`${watch.name}: ver modelo`}
    >
      {/* pedestal: luz que acompanha o ponteiro */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(ellipse_60%_55%_at_50%_42%,#1d2326_0%,#0e1112_70%)] transition-transform duration-700 ease-[cubic-bezier(.2,.7,.1,1)] group-hover:-translate-y-0.5">
        <div
          aria-hidden
          className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          style={{ background: 'radial-gradient(circle at var(--lx,50%) var(--ly,40%), rgba(233,220,192,.16), transparent 45%)' }}
        />
        <div
          className="absolute inset-[6%] transition-transform duration-[900ms] ease-[cubic-bezier(.2,.7,.1,1)] [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] group-hover:scale-[1.03]"
        >
          <Image
            src={`/renders/${watch.slug}-0-three.png`}
            alt={`${watch.name}, renderização 3D em três quartos`}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            className="object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]"
          />
        </div>
        <span className="absolute top-5 left-5 font-mono text-[10.5px] tracking-[0.2em] text-paper/45">0{index + 1}</span>
        <span className="absolute top-5 right-5 font-mono text-[10.5px] tracking-[0.2em] text-gold/80 uppercase">
          {watch.line} · {watch.since}
        </span>
        <span aria-hidden className="absolute inset-x-[18%] bottom-[7%] h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      </div>
      <div className="pt-6">
        <h3 className="display text-[clamp(24px,2.2vw,32px)] tracking-[0.06em]">{watch.name}</h3>
        <p className="mt-3 max-w-[38ch] text-[14.5px] leading-relaxed text-paper/65">{watch.description}</p>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px] tracking-[0.14em] text-paper/55 uppercase">
          {watch.highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <span className="mt-6 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
          <span className="link-draw group-hover:[background-size:100%_1px]">Explorar modelo</span>
          <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  )
}
