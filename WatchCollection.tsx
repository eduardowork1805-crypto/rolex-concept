import { watches } from '@/lib/watches'
import { WatchCard } from './WatchCard'
import { MaskReveal } from './Reveal'

export function WatchCollection() {
  return (
    <section id="colecao" aria-labelledby="col-title" className="relative bg-ink py-28 md:py-36">
      <div className="container-x">
        <div className="mb-16 grid gap-8 md:mb-20 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <p className="eyebrow">Coleção · 6 linhas</p>
            <h2 id="col-title" className="display mt-5 text-[clamp(32px,5.2vw,80px)]">
              <MaskReveal>Seis relógios,</MaskReveal>
              <MaskReveal delay={0.08}>
                <span className="text-gold">seis ofícios</span>
              </MaskReveal>
            </h2>
          </div>
          <p className="max-w-[46ch] text-[15.5px] leading-relaxed text-paper/65 md:justify-self-end">
            Do mergulho à vela, cada linha nasceu para uma tarefa. Todas usam caixa Oyster e movimento automático certificado como
            Superlative Chronometer: −2/+2 segundos por dia, medidos com o relógio já montado.
          </p>
        </div>
        <div className="grid gap-x-8 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
          {watches.map((w, i) => (
            <WatchCard key={w.slug} watch={w} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
