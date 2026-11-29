import Link from 'next/link'
import { NAV, Wordmark } from '@/lib/nav'
import { watches } from '@/lib/watches'

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-ink pt-20 pb-10">
      <div className="container-x">
        <p className="display max-w-[16ch] text-[clamp(34px,5.4vw,76px)] text-paper/90">
          Um estudo sobre <span className="text-gold">precisão</span> mecânica.
        </p>
        <div className="mt-16 grid gap-12 border-t border-white/[0.06] pt-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Wordmark />
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed text-muted">
              Projeto conceitual independente de design e 3D. Não é um site oficial, não vende relógios e não tem afiliação, patrocínio ou
              autorização da Rolex SA.
            </p>
          </div>
          <nav aria-label="Rodapé">
            <p className="eyebrow mb-5">Navegação</p>
            <ul className="space-y-3">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link-draw text-sm text-paper/80 hover:text-paper">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow mb-5">Modelos</p>
            <ul className="space-y-3">
              {watches.map((w) => (
                <li key={w.slug}>
                  <Link href={`/modelos/${w.slug}`} className="link-draw text-sm text-paper/80 hover:text-paper">
                    {w.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Compra oficial</p>
            <p className="text-sm leading-relaxed text-muted">Preço, estoque e garantia só com um revendedor oficial.</p>
            <a
              href="https://www.rolex.com/store-locator"
              target="_blank"
              rel="noopener noreferrer"
              className="link-draw mt-4 inline-block text-sm text-gold"
            >
              Localizador de revendedores ↗
            </a>
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-3 border-t border-white/[0.06] pt-8 font-mono text-[10.5px] tracking-[0.12em] text-muted uppercase md:flex-row md:justify-between">
          <span>Rolex, Oyster, Submariner, Daytona, Datejust, GMT-Master II, Day-Date e Yacht-Master são marcas da Rolex SA.</span>
          <span>Renderizações 3D procedurais deste projeto · 2026</span>
        </div>
      </div>
    </footer>
  )
}
