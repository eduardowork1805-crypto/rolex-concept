'use client'

import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

/**
 * Revelação por máscara, uma vez, quando o título entra na tela.
 * O observador fica no invólucro (visível); o texto deslocado é o filho.
 */
export function MaskReveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.span
      className={`-mt-[0.18em] block overflow-hidden pt-[0.18em] pb-[0.06em] ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: '105%' }, show: { y: 0 } }}
        transition={{ duration: 1.1, delay, ease: [0.2, 0.7, 0.1, 1] }}
      >
        {children}
      </motion.span>
    </motion.span>
  )
}
