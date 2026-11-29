'use client'

import { motion } from 'framer-motion'

/** Transição entre páginas: cortina escura que se recolhe para cima. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[60] bg-ink"
        initial={{ clipPath: 'inset(0 0 0% 0)' }}
        animate={{ clipPath: 'inset(0 0 100% 0)' }}
        transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1], delay: 0.05 }}
      />
      {children}
    </>
  )
}
