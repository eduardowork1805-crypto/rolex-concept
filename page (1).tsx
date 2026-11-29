import dynamic from 'next/dynamic'
import { Hero } from '@/components/Hero'
import { WatchCollection } from '@/components/WatchCollection'
import { TechnologySection } from '@/components/TechnologySection'
import { HistorySection } from '@/components/HistorySection'
import { ContactSection } from '@/components/ContactSection'

// Seções 3D abaixo da dobra ficam em chunks separados.
const ModelsSection = dynamic(() => import('@/components/ModelsSection').then((m) => m.ModelsSection))
const MechanismAnimation = dynamic(() => import('@/components/MechanismAnimation').then((m) => m.MechanismAnimation))

export default function Home() {
  return (
    <>
      <Hero />
      <WatchCollection />
      <ModelsSection />
      <MechanismAnimation />
      <TechnologySection />
      <HistorySection />
      <ContactSection />
    </>
  )
}
