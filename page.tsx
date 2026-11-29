import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getWatch, watches } from '@/lib/watches'
import { ProductDetails } from '@/components/ProductDetails'

export function generateStaticParams() {
  return watches.map((w) => ({ slug: w.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const w = getWatch(slug)
  if (!w) return {}
  return {
    title: `${w.name} ${w.reference} em 3D · Estudo conceitual`,
    description: `${w.description} Visualizador 3D, galeria e especificações. Projeto independente, sem afiliação com a Rolex SA.`,
  }
}

export default async function ModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const w = getWatch(slug)
  if (!w) notFound()
  return <ProductDetails watch={w} />
}
