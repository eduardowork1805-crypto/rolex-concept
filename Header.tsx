'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { NAV, Wordmark } from '@/lib/nav'

const ease = [0.2, 0.7, 0.1, 1] as const

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.6, ease }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background,backdrop-filter,border-color] duration-700 ${
          scrolled || open
            ? 'border-b border-white/[0.06] bg-[rgba(8,10,10,0.62)] backdrop-blur-xl backdrop-saturate-150'
            : 'border-b border-transparent'
        }`}
      >
        <div className="container-x flex h-[72px] items-center justify-between">
          <Link href="/" aria-label="Início, estudo conceitual Rolex" className="relative z-10">
            <Wordmark />
          </Link>
          <nav aria-label="Principal" className="hidden xl:block">
            <ul className="flex items-center gap-9">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link-draw font-mono text-[11px] tracking-[0.2em] text-paper/75 uppercase transition-colors hover:text-paper">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/#contato" className="btn btn-ghost hidden !h-10 !px-5 md:inline-flex">
              Solicitar informações
            </Link>
            <button
              type="button"
              className="relative z-10 flex h-11 w-11 items-center justify-center xl:hidden"
              aria-expanded={open}
              aria-controls="menu-movel"
              aria-label={open ? 'Fechar menu' : 'Abrir menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3 w-6">
                <span className={`absolute left-0 h-px w-6 bg-paper transition-transform duration-500 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-px w-6 bg-paper transition-transform duration-500 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-movel"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }}
            className="fixed inset-0 z-40 flex flex-col bg-ink pt-[72px] xl:hidden"
          >
            <nav aria-label="Menu" className="container-x flex flex-1 flex-col justify-center">
              <ul>
                {NAV.map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease }}
                    className="border-b border-white/[0.07]"
                  >
                    <Link href={n.href} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-4">
                      <span className="display text-[clamp(30px,9vw,54px)]">{n.label}</span>
                      <span className="font-mono text-[11px] text-gold">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link href="/#contato" onClick={() => setOpen(false)} className="btn btn-primary mt-10 w-full">
                Solicitar informações
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
