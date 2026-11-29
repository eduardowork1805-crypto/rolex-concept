'use client'

import { Canvas, type CanvasProps } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { useInView, useWebGL } from '@/lib/hooks'

type Props = Omit<CanvasProps, "children" | "fallback"> & {
  children: ReactNode
  /** Imagem estática quando não houver WebGL. */
  staticImage: { src: string; alt: string }
  className?: string
  /** Mantém renderizando mesmo fora da tela (padrão: pausa). */
  alwaysOn?: boolean
}

/**
 * Canvas montado quando a seção chega perto da viewport; o loop de renderização
 * pausa sempre que ela sai da tela. Sem WebGL, mostra uma renderização estática.
 */
export function SceneCanvas({ children, staticImage, className, alwaysOn, ...rest }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const near = useInView(box, '400px')
  const visible = useInView(box, '0px')
  const webgl = useWebGL()
  // monta uma vez ao se aproximar e não desmonta mais: só pausa o loop
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (near || alwaysOn) setMounted(true)
  }, [near, alwaysOn])

  return (
    <div ref={box} className={className}>
      {webgl === false ? (
        <Image src={staticImage.src} alt={staticImage.alt} fill sizes="100vw" className="object-contain" priority />
      ) : (
        mounted &&
        webgl && (
          <Canvas
            dpr={[1, 1.75]}
            gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
            frameloop={visible || alwaysOn ? 'always' : 'never'}
            {...rest}
          >
            <Suspense fallback={null}>{children}</Suspense>
          </Canvas>
        )
      )}
    </div>
  )
}
