export const NAV = [
  { href: '/#inicio', label: 'Início' },
  { href: '/#colecao', label: 'Coleção' },
  { href: '/#modelos', label: 'Modelos' },
  { href: '/#tecnologia', label: 'Tecnologia' },
  { href: '/#historia', label: 'História' },
  { href: '/#contato', label: 'Contato' },
]

export function Wordmark() {
  return (
    <span className="flex items-baseline gap-3">
      <span className="font-display text-[22px] tracking-[0.28em] text-paper">ROLEX</span>
      <span className="hidden font-mono text-[9.5px] tracking-[0.2em] text-gold uppercase sm:inline">Estudo conceitual</span>
    </span>
  )
}
