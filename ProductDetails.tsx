'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { watches, type Watch } from '@/lib/watches'
import { WatchViewer3D } from './WatchViewer3D'
import { ContactSection } from './ContactSection'

const ANGLES = [
  { a: 'front', label: 'Frente' },
  { a: 'three', label: 'Três quartos' },
  { a: 'side', label: 'Perfil e coroa' },
  { a: 'top', label: 'Mostrador' },
]

export function ProductDetails({ watch }: { watch: Watch }) {
  const [variant, setVariant] = useState(0)
  const [shot, setShot] = useState(1)
  const idx = watches.findIndex((w) => w.slug === watch.slug)
  const prev = watches[(idx + watches.length - 1) % watches.length]
  const next = watches[(idx + 1) % watches.length]

  return (
    <>
      {/* Abertura: visualizador 3D + identidade */}
      <section aria-labelledby="p-title" className="relative overflow-hidden bg-ink pt-[72px]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_62%_50%,#123a2b_0%,#08150f_55%,#060707_100%)]" />
        <div className="container-x relative grid min-h-[calc(100svh-72px)] gap-8 py-10 lg:grid-cols-[minmax(300px,420px)_1fr] lg:items-center lg:gap-14">
          <div className="order-2 lg:order-1">
            <nav aria-label="Trilha" className="font-mono text-[10.5px] tracking-[0.18em] text-paper/45 uppercase">
              <Link href="/#colecao" className="link-draw hover:text-paper">
                Coleção
              </Link>{' '}
              / <span className="text-paper/70">{watch.name}</span>
            </nav>
            <p className="eyebrow mt-8">
              {watch.line} · desde {watch.since}
            </p>
            <h1 id="p-title" className="display mt-4 text-[clamp(40px,5vw,78px)]">
              Rolex {watch.name}
            </h1>
            <p className="mt-2 font-mono text-[12px] tracking-[0.2em] text-paper/55">REF. {watch.reference}</p>
            <p className="mt-6 max-w-[42ch] text-[15.5px] leading-relaxed text-paper/70">{watch.description}</p>

            {watch.variants.length > 1 && (
              <fieldset className="mt-8">
                <legend className="font-mono text-[10.5px] tracking-[0.18em] text-paper/55 uppercase">Variação</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {watch.variants.map((v, i) => (
                    <button
                      key={v.name}
                      type="button"
                      aria-pressed={i === variant}
                      onClick={() => setVariant(i)}
                      className={`flex min-h-11 items-center gap-3 border px-4 text-[13px] transition-colors ${i === variant ? 'border-gold text-paper' : 'border-white/15 text-paper/60 hover:border-white/40 hover:text-paper'}`}
                    >
                      <span className="h-3.5 w-3.5 rounded-full border border-white/30" style={{ background: v.look.dial }} />
                      {v.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-8 border-l border-gold/60 pl-5">
              <p className="font-mono text-[10.5px] tracking-[0.18em] text-gold uppercase">Disponibilidade</p>
              <p className="mt-2 text-[14px] leading-relaxed text-paper/65">
                Preço e estoque não são publicados aqui. Consulte um revendedor oficial.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="#contato" className="btn btn-primary">
                Solicitar informações <span className="arrow">→</span>
              </Link>
              <a href="https://www.rolex.com/store-locator" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Encontrar revendedor <span className="arrow">↗</span>
              </a>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <WatchViewer3D watch={watch} variant={variant} className="h-[62svh] min-h-[420px] lg:h-[82svh]" />
          </div>
        </div>
      </section>

      {/* Galeria de renderizações */}
      <section aria-labelledby="g-title" className="bg-graphite py-24 md:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 id="g-title" className="display text-[clamp(32px,3.8vw,58px)]">
              Galeria do {watch.name}
            </h2>
            <div role="tablist" aria-label="Ângulo" className="flex flex-wrap gap-x-6 gap-y-2">
              {ANGLES.map((a, i) => (
                <button
                  key={a.a}
                  role="tab"
                  aria-selected={i === shot}
                  onClick={() => setShot(i)}
                  className={`link-draw min-h-11 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors ${i === shot ? 'text-gold [background-size:100%_1px]' : 'text-paper/55 hover:text-paper'}`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-[2fr_1fr]">
            <div className="relative aspect-square overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#1e2427_0%,#0d0f10_70%)] md:aspect-[4/3]">
              <AnimatePresence mode="wait">
                <motion.div key={`${variant}-${shot}`} initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-[5%]">
                  <Image
                    src={`/renders/${watch.slug}-${variant}-${ANGLES[shot].a}.png`}
                    alt={`${watch.name}, ${watch.variants[variant].name}, vista ${ANGLES[shot].label.toLowerCase()}`}
                    fill
                    sizes="(min-width: 768px) 60vw, 92vw"
                    className="object-contain"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="grid grid-cols-4 gap-4 md:grid-cols-2">
              {ANGLES.map((a, i) => (
                <button
                  key={a.a}
                  type="button"
                  onClick={() => setShot(i)}
                  aria-label={`Ver ${a.label}`}
                  className={`group relative aspect-square overflow-hidden bg-[#0f1213] outline-1 transition-[outline-color] ${i === shot ? 'outline outline-gold' : 'outline-transparent hover:outline hover:outline-white/25'}`}
                >
                  <Image src={`/renders/${watch.slug}-${variant}-${a.a}.png`} alt="" fill sizes="15vw" className="object-contain p-[8%] transition-transform duration-700 group-hover:scale-[1.03]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Especificações */}
      <section aria-labelledby="s-title" className="bg-ink py-24 md:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Ficha técnica</p>
            <h2 id="s-title" className="display mt-5 text-[clamp(32px,3.8vw,58px)]">
              Especificações
            </h2>
            <p className="mt-6 max-w-[38ch] text-[14px] leading-relaxed text-paper/55">
              Dados da referência {watch.reference}, conferidos em fontes públicas em novembro de 2026. Antes de comprar, confirme no site
              oficial ou com o revendedor.
            </p>
          </div>
          <dl className="border-t border-white/10">
            {watch.specs.map((s) => (
              <div key={s.label} className="grid grid-cols-[minmax(120px,0.8fr)_1.6fr] gap-6 border-b border-white/10 py-5">
                <dt className="font-mono text-[10.5px] tracking-[0.18em] text-paper/50 uppercase">{s.label}</dt>
                <dd className="text-[15.5px] text-paper/90">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <ContactSection defaultModel={watch.slug} />

      {/* Navegação entre modelos */}
      <nav aria-label="Outros modelos" className="grid border-t border-white/[0.06] bg-ink md:grid-cols-2">
        {[
          { w: prev, dir: 'Anterior', align: 'items-start' },
          { w: next, dir: 'Próximo', align: 'items-start md:items-end md:text-right' },
        ].map(({ w, dir, align }) => (
          <Link key={dir} href={`/modelos/${w.slug}`} className={`group flex flex-col gap-3 border-white/[0.06] px-[var(--gutter)] py-14 transition-colors first:border-b hover:bg-graphite md:first:border-r md:first:border-b-0 ${align}`}>
            <span className="font-mono text-[10.5px] tracking-[0.2em] text-gold uppercase">{dir}</span>
            <span className="display text-[clamp(28px,3.4vw,48px)] transition-transform duration-500 group-hover:translate-x-1">{w.name}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
