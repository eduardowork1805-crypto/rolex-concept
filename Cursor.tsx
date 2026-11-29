'use client'

import { useEffect, useRef } from 'react'

/** Cursor discreto: ponto + anel que cresce sobre elementos clicáveis. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return
    document.documentElement.classList.add('has-cursor')
    let x = -100, y = -100, rx = -100, ry = -100, scale = 1, target = 1
    let raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      const el = e.target as HTMLElement
      target = el.closest('a,button,[data-cursor="grab"],select,input,textarea,label') ? 2.2 : 1
      if (ring.current) ring.current.dataset.grab = el.closest('[data-cursor="grab"]') ? '1' : ''
    }
    const tick = () => {
      rx += (x - rx) * 0.18
      ry += (y - ry) * 0.18
      scale += (target - scale) * 0.15
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0) scale(${scale})`
      raf = requestAnimationFrame(tick)
    }
    window.addEventListener('pointermove', move)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[90] hidden mix-blend-difference [@media(pointer:fine)]:block">
      <div ref={dot} className="absolute -top-[2px] -left-[2px] h-1 w-1 rounded-full bg-paper" />
      <div
        ref={ring}
        className="absolute -top-4 -left-4 h-8 w-8 rounded-full border border-paper/60 transition-[border-color] duration-300 data-[grab='1']:border-gold"
      />
    </div>
  )
}
