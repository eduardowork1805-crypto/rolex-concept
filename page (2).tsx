import { notFound } from 'next/navigation'
import { RenderClient } from './RenderClient'

// Rota de apoio: só existe em desenvolvimento, para regenerar /public/renders.
export default function RenderPage() {
  if (process.env.NODE_ENV === 'production' && !process.env.ENABLE_RENDER_ROUTE) notFound()
  return <RenderClient />
}
