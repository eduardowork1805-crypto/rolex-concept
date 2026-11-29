'use client'

import { Environment, Lightformer } from '@react-three/drei'

/** Ambiente HDRI gerado em tempo real (sem baixar arquivos .hdr). */
export function Studio({ warm = false }: { warm?: boolean }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 6, 6]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-5, -2, 4]} intensity={0.5} color="#cfe0d6" />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={['#202326']} />
        {/* softbox superior larga */}
        <Lightformer form="rect" intensity={3.2} color={warm ? '#fff1d6' : '#ffffff'} position={[0, 7, 3]} scale={[14, 5, 1]} rotation-x={Math.PI / 2.3} />
        {/* faixas verticais laterais: dão o filete brilhante na caixa */}
        <Lightformer form="rect" intensity={3} position={[-7, 1, 1]} scale={[3, 12, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={2.2} color="#e4eee8" position={[7, 0, 1]} scale={[3, 12, 1]} rotation-y={-Math.PI / 2} />
        {/* frontal suave para o mostrador e os ponteiros */}
        <Lightformer form="rect" intensity={1.6} position={[0, 0, 9]} scale={[10, 6, 1]} />
        <Lightformer form="ring" intensity={4} color="#f3e2b5" position={[3, 3, 7]} scale={2.2} />
        <Lightformer form="rect" intensity={1.2} position={[0, -6, 2]} scale={[12, 3, 1]} rotation-x={-Math.PI / 2.4} />
        <Lightformer form="rect" intensity={0.8} position={[0, 2, -8]} scale={[14, 6, 1]} rotation-y={Math.PI} />
      </Environment>
    </>
  )
}
