'use client'

import { useState } from 'react'
import { watches } from '@/lib/watches'

type Errors = Partial<Record<'nome' | 'email' | 'modelo', string>>

export function ContactSection({ defaultModel = '' }: { defaultModel?: string }) {
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState(false)

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const err: Errors = {}
    if (!String(f.get('nome') ?? '').trim()) err.nome = 'Informe seu nome.'
    const email = String(f.get('email') ?? '')
    if (!/^\S+@\S+\.\S+$/.test(email)) err.email = 'Informe um e-mail válido.'
    if (!f.get('modelo')) err.modelo = 'Escolha um modelo.'
    setErrors(err)
    if (Object.keys(err).length === 0) setSent(true)
  }

  return (
    <section id="contato" aria-labelledby="con-title" className="relative overflow-hidden bg-graphite py-28 md:py-36">
      <div aria-hidden className="absolute -top-1/3 -right-1/4 h-[80vmax] w-[80vmax] rounded-full bg-[radial-gradient(circle,#11392c_0%,transparent_60%)] opacity-70" />
      <div className="container-x relative grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">
        <div>
          <p className="eyebrow">Contato</p>
          <h2 id="con-title" className="display mt-5 text-[clamp(28px,5vw,76px)]">
            Solicitar informações
          </h2>
          <p className="mt-6 max-w-[42ch] text-[15.5px] leading-relaxed text-paper/65">
            Preço, disponibilidade e prazo só são informados por um revendedor oficial. Este formulário é demonstrativo: em produção, ele
            encaminharia o pedido para a loja mais próxima.
          </p>
          <div className="mt-10 border-t border-white/10 pt-8">
            <p className="font-mono text-[10.5px] tracking-[0.18em] text-gold uppercase">Prefere ir direto à loja?</p>
            <a href="https://www.rolex.com/store-locator" target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-5">
              Encontrar revendedor <span className="arrow">↗</span>
            </a>
          </div>
        </div>

        {sent ? (
          <div role="status" className="self-center border-l border-gold py-6 pl-8">
            <p className="display text-[34px]">Pedido registrado</p>
            <p className="mt-3 max-w-[40ch] text-paper/65">
              Nesta demonstração nada foi enviado. Em produção, um revendedor oficial responderia por e-mail.
            </p>
            <button type="button" onClick={() => setSent(false)} className="link-draw mt-6 font-mono text-[11px] tracking-[0.18em] text-gold uppercase">
              Novo pedido
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="grid gap-8 sm:grid-cols-2">
            <div>
              <label htmlFor="nome" className="font-mono text-[10.5px] tracking-[0.18em] text-paper/60 uppercase">
                Nome
              </label>
              <input id="nome" name="nome" autoComplete="name" aria-invalid={!!errors.nome} aria-describedby={errors.nome ? 'nome-err' : undefined} />
              {errors.nome && <p id="nome-err" className="mt-2 text-[13px] text-[#e39a8c]">{errors.nome}</p>}
            </div>
            <div>
              <label htmlFor="email" className="font-mono text-[10.5px] tracking-[0.18em] text-paper/60 uppercase">
                E-mail
              </label>
              <input id="email" name="email" type="email" autoComplete="email" placeholder="voce@exemplo.example" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-err' : undefined} />
              {errors.email && <p id="email-err" className="mt-2 text-[13px] text-[#e39a8c]">{errors.email}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="modelo" className="font-mono text-[10.5px] tracking-[0.18em] text-paper/60 uppercase">
                Modelo de interesse
              </label>
              <select id="modelo" name="modelo" defaultValue={defaultModel} aria-invalid={!!errors.modelo} aria-describedby={errors.modelo ? 'modelo-err' : undefined}>
                <option value="" disabled>
                  Escolha
                </option>
                {watches.map((w) => (
                  <option key={w.slug} value={w.slug}>
                    {w.name} · {w.reference}
                  </option>
                ))}
              </select>
              {errors.modelo && <p id="modelo-err" className="mt-2 text-[13px] text-[#e39a8c]">{errors.modelo}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="msg" className="font-mono text-[10.5px] tracking-[0.18em] text-paper/60 uppercase">
                Mensagem (opcional)
              </label>
              <textarea id="msg" name="msg" rows={3} className="resize-none" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" className="btn btn-primary w-full sm:w-auto">
                Solicitar informações <span className="arrow">→</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
