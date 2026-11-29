// Dados de referência. Especificações conferidas em fontes públicas (rolex.com,
// newsroom.rolex.com e imprensa especializada) em nov/2026. Sem preços nem
// disponibilidade: isso só um revendedor autorizado informa.

export type WatchLook = {
  metal: 'steel' | 'yellow' | 'everose' | 'rolesium'
  dial: string // cor do mostrador
  bezel: 'ceramic' | 'fluted' | 'tachymeter' | 'gmt' | 'bidirectional'
  bezelColor: string
  bezelColor2?: string // GMT bicolor
  bracelet: 'oyster' | 'jubilee' | 'president'
  chrono?: boolean
  dayDate?: boolean
  date?: boolean
}

export type Watch = {
  slug: string
  name: string
  reference: string
  since: number
  line: string
  description: string
  highlights: string[]
  specs: { label: string; value: string }[]
  variants: { name: string; look: WatchLook }[]
}

export const watches: Watch[] = [
  {
    slug: 'submariner',
    name: 'Submariner',
    reference: '124060',
    since: 1953,
    line: 'Mergulho',
    description:
      'Relógio de mergulho com luneta giratória unidirecional e estanqueidade de 300 metros. A referência 124060 não tem data.',
    highlights: ['300 m de estanqueidade', 'Luneta Cerachrom', 'Calibre 3230'],
    specs: [
      { label: 'Caixa', value: 'Oyster, 41 mm, Oystersteel' },
      { label: 'Estanqueidade', value: '300 m' },
      { label: 'Luneta', value: 'Unidirecional, graduada 60 min, inserto Cerachrom' },
      { label: 'Movimento', value: 'Calibre 3230, automático' },
      { label: 'Reserva de marcha', value: 'Aprox. 70 horas' },
      { label: 'Precisão', value: '−2/+2 s por dia, após encaixe' },
      { label: 'Pulseira', value: 'Oyster, elos de três peças' },
    ],
    variants: [
      { name: 'Oystersteel · preto', look: { metal: 'steel', dial: '#0b0c0d', bezel: 'ceramic', bezelColor: '#0d0e10', bracelet: 'oyster' } },
    ],
  },
  {
    slug: 'cosmograph-daytona',
    name: 'Cosmograph Daytona',
    reference: '126500LN',
    since: 1963,
    line: 'Cronógrafo',
    description:
      'Cronógrafo criado para pilotos, com escala taquimétrica na luneta para medir velocidades médias de até 400 unidades por hora.',
    highlights: ['Cronógrafo', 'Escala taquimétrica', 'Calibre 4131'],
    specs: [
      { label: 'Caixa', value: 'Oyster, 40 mm, Oystersteel' },
      { label: 'Estanqueidade', value: '100 m' },
      { label: 'Luneta', value: 'Escala taquimétrica, inserto Cerachrom' },
      { label: 'Movimento', value: 'Calibre 4131, cronógrafo automático' },
      { label: 'Reserva de marcha', value: 'Aprox. 72 horas' },
      { label: 'Precisão', value: '−2/+2 s por dia, após encaixe' },
      { label: 'Pulseira', value: 'Oyster, elos de três peças' },
    ],
    variants: [
      { name: 'Oystersteel · branco', look: { metal: 'steel', dial: '#eeeae0', bezel: 'tachymeter', bezelColor: '#0d0e10', bracelet: 'oyster', chrono: true } },
      { name: 'Oystersteel · preto', look: { metal: 'steel', dial: '#0b0c0d', bezel: 'tachymeter', bezelColor: '#0d0e10', bracelet: 'oyster', chrono: true } },
    ],
  },
  {
    slug: 'datejust',
    name: 'Datejust 41',
    reference: '126300',
    since: 1945,
    line: 'Clássico',
    description:
      'Primeiro relógio de pulso automático e à prova d’água com data em janela no mostrador, lançado em 1945.',
    highlights: ['Data com lente Cyclope', '100 m de estanqueidade', 'Calibre 3235'],
    specs: [
      { label: 'Caixa', value: 'Oyster, 41 mm, Oystersteel' },
      { label: 'Estanqueidade', value: '100 m' },
      { label: 'Luneta', value: 'Lisa (versões caneladas em ouro branco)' },
      { label: 'Movimento', value: 'Calibre 3235, automático' },
      { label: 'Reserva de marcha', value: 'Aprox. 70 horas' },
      { label: 'Precisão', value: '−2/+2 s por dia, após encaixe' },
      { label: 'Pulseira', value: 'Oyster ou Jubilee' },
    ],
    variants: [
      { name: 'Oystersteel · azul', look: { metal: 'steel', dial: '#1a3156', bezel: 'fluted', bezelColor: '#d8dadc', bracelet: 'jubilee', date: true } },
      { name: 'Oystersteel · verde', look: { metal: 'steel', dial: '#1f4a35', bezel: 'fluted', bezelColor: '#d8dadc', bracelet: 'jubilee', date: true } },
      { name: 'Oystersteel · prata', look: { metal: 'steel', dial: '#c9c9c4', bezel: 'fluted', bezelColor: '#d8dadc', bracelet: 'oyster', date: true } },
    ],
  },
  {
    slug: 'gmt-master-ii',
    name: 'GMT-Master II',
    reference: '126710',
    since: 1955,
    line: 'Viagem',
    description:
      'Mostra dois fusos horários ao mesmo tempo: o ponteiro de 24 horas lê o segundo fuso na luneta bicolor giratória.',
    highlights: ['Dois fusos horários', 'Luneta bicolor 24 h', 'Calibre 3285'],
    specs: [
      { label: 'Caixa', value: 'Oyster, 40 mm, Oystersteel' },
      { label: 'Estanqueidade', value: '100 m' },
      { label: 'Luneta', value: 'Bidirecional, graduada 24 h, Cerachrom bicolor' },
      { label: 'Movimento', value: 'Calibre 3285, automático' },
      { label: 'Reserva de marcha', value: 'Aprox. 70 horas' },
      { label: 'Precisão', value: '−2/+2 s por dia, após encaixe' },
      { label: 'Pulseira', value: 'Oyster ou Jubilee' },
    ],
    variants: [
      { name: 'Azul e vermelho', look: { metal: 'steel', dial: '#0b0c0d', bezel: 'gmt', bezelColor: '#8e1a22', bezelColor2: '#1b2f63', bracelet: 'jubilee', date: true } },
      { name: 'Azul e preto', look: { metal: 'steel', dial: '#0b0c0d', bezel: 'gmt', bezelColor: '#1b2f63', bezelColor2: '#0d0e10', bracelet: 'oyster', date: true } },
    ],
  },
  {
    slug: 'day-date',
    name: 'Day-Date 40',
    reference: '228235',
    since: 1956,
    line: 'Prestígio',
    description:
      'Primeiro relógio de pulso a mostrar o dia da semana por extenso. Feito apenas em ouro 18 quilates ou platina.',
    highlights: ['Dia da semana por extenso', 'Ouro 18 ct ou platina', 'Calibre 3255'],
    specs: [
      { label: 'Caixa', value: 'Oyster, 40 mm, ouro Everose 18 ct' },
      { label: 'Estanqueidade', value: '100 m' },
      { label: 'Luneta', value: 'Canelada' },
      { label: 'Movimento', value: 'Calibre 3255, automático' },
      { label: 'Reserva de marcha', value: 'Aprox. 70 horas' },
      { label: 'Precisão', value: '−2/+2 s por dia, após encaixe' },
      { label: 'Pulseira', value: 'President, elos semicirculares de três peças' },
    ],
    variants: [
      { name: 'Everose · chocolate', look: { metal: 'everose', dial: '#3a2219', bezel: 'fluted', bezelColor: '#d9a184', bracelet: 'president', dayDate: true, date: true } },
      { name: 'Ouro amarelo · champanhe', look: { metal: 'yellow', dial: '#c9b07a', bezel: 'fluted', bezelColor: '#d9b562', bracelet: 'president', dayDate: true, date: true } },
    ],
  },
  {
    slug: 'yacht-master',
    name: 'Yacht-Master 40',
    reference: '126622',
    since: 1992,
    line: 'Vela',
    description:
      'Relógio náutico com luneta bidirecional em platina e caixa em Rolesium, a combinação de Oystersteel e platina.',
    highlights: ['Luneta em platina', 'Rolesium', 'Calibre 3235'],
    specs: [
      { label: 'Caixa', value: 'Oyster, 40 mm, Rolesium' },
      { label: 'Estanqueidade', value: '100 m' },
      { label: 'Luneta', value: 'Bidirecional, graduada 60 min, platina' },
      { label: 'Movimento', value: 'Calibre 3235, automático' },
      { label: 'Reserva de marcha', value: 'Aprox. 70 horas' },
      { label: 'Precisão', value: '−2/+2 s por dia, após encaixe' },
      { label: 'Pulseira', value: 'Oyster, elos de três peças' },
    ],
    variants: [
      { name: 'Rolesium · cinza ardósia', look: { metal: 'rolesium', dial: '#3d4247', bezel: 'bidirectional', bezelColor: '#e2e4e6', bracelet: 'oyster', date: true } },
    ],
  },
]

export const getWatch = (slug: string) => watches.find((w) => w.slug === slug)

export const timeline = [
  { year: '1905', title: 'Londres', text: 'Hans Wilsdorf funda a Wilsdorf & Davis, empresa que distribui relógios de pulso.' },
  { year: '1919', title: 'Genebra', text: 'A sede da empresa se muda para Genebra, na Suíça.' },
  { year: '1926', title: 'Caixa Oyster', text: 'Caixa hermética que protege o movimento de água e poeira.' },
  { year: '1931', title: 'Rotor Perpetual', text: 'Sistema de corda automática por rotor livre, patenteado neste ano.' },
  { year: '1945', title: 'Datejust', text: 'Data em janela no mostrador, mudando automaticamente.' },
  { year: '1953', title: 'Submariner', text: 'Relógio de mergulho estanque a 100 metros no lançamento.' },
  { year: '1960', title: '10.916 metros', text: 'O protótipo Deep Sea Special desce à Fossa das Marianas preso ao batiscafo Trieste.' },
  { year: '1963', title: 'Daytona', text: 'Cronógrafo com escala taquimétrica gravada na luneta.' },
]
