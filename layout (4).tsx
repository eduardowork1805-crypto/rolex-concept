import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Manrope, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const bodoni = Bodoni_Moda({ subsets: ['latin'], variable: '--font-bodoni', display: 'swap', weight: ['400', '500'] })
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-jb', display: 'swap', weight: ['400', '500'] })

export const metadata: Metadata = {
  title: 'Rolex em 3D · Estudo conceitual',
  description:
    'Estudo conceitual independente: seis linhas de relógios Rolex em 3D interativo, com mecanismo explodido, especificações conferidas e contato com revendedores autorizados.',
  openGraph: {
    title: 'Rolex em 3D · Estudo conceitual',
    description: 'Seis linhas de relógios em 3D interativo. Projeto independente, sem afiliação com a Rolex SA.',
    type: 'website',
    locale: 'pt_BR',
  },
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = { themeColor: '#060707', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${bodoni.variable} ${manrope.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
