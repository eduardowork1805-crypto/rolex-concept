'use client'

import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { WatchLook } from '@/lib/watches'
import { bezelTexture, dialTexture } from './textures'

// Escala: 1 unidade = 10 mm. Mostrador voltado para +Z.

export type WatchPart = 'bezel' | 'dial' | 'crown' | 'bracelet' | 'case' | 'crystal'

const METALS: Record<WatchLook['metal'], string> = {
  steel: '#d9dbde',
  rolesium: '#d4d7db',
  yellow: '#e6bb62',
  everose: '#e2a387',
}

function useMaterials(look: WatchLook) {
  return useMemo(() => {
    const c = METALS[look.metal]
    const polished = new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 0.12, clearcoat: 0.4, clearcoatRoughness: 0.08, envMapIntensity: 1.2 })
    const linkPolished = new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 0.2, envMapIntensity: 1.5 })
    const brushed = new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 0.36, envMapIntensity: 1.35 })
    const dark = new THREE.MeshStandardMaterial({ color: '#0c0d0e', metalness: 0.4, roughness: 0.5 })
    const lume = new THREE.MeshStandardMaterial({ color: '#f1efe6', roughness: 0.6, emissive: '#cfe8d6', emissiveIntensity: 0.06 })
    const dial = new THREE.MeshPhysicalMaterial({ map: dialTexture(look), metalness: 0.35, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 })
    const insert = new THREE.MeshPhysicalMaterial({ map: bezelTexture(look), metalness: look.bezel === 'bidirectional' ? 1 : 0.1, roughness: look.bezel === 'bidirectional' ? 0.15 : 0.18, clearcoat: 1, clearcoatRoughness: 0.05 })
    const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, transparent: true, opacity: 0.12, clearcoat: 1, clearcoatRoughness: 0, ior: 1.77, reflectivity: 1, depthWrite: false })
    const cyclops = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0, transparent: true, opacity: 0.05, clearcoat: 1, depthWrite: false })
    const handMetal = new THREE.MeshPhysicalMaterial({ color: look.metal === 'steel' || look.metal === 'rolesium' ? '#eceef0' : c, metalness: 1, roughness: 0.08 })
    const red = new THREE.MeshStandardMaterial({ color: '#b3242c', roughness: 0.4 })
    return { polished, linkPolished, brushed, dark, lume, dial, insert, glass, cyclops, handMetal, red }
  }, [look])
}

function lathe(points: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments)
  g.rotateX(Math.PI / 2) // eixo Y → Z
  return g
}

/** Caneluras: ondula a superfície inclinada da luneta em 54 sulcos radiais. */
function fluted(g: THREE.BufferGeometry) {
  const pos = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    const r = Math.hypot(v.x, v.y)
    if (v.z > 0.21 && r > 1.62) {
      const phi = Math.atan2(v.y, v.x)
      const k = Math.pow(Math.abs(Math.cos(phi * 27)), 0.6) // 54 cristas
      const amt = 0.032 * (k - 0.5)
      v.x += (v.x / r) * amt
      v.y += (v.y / r) * amt
      v.z += amt * 0.6
      pos.setXYZ(i, v.x, v.y, v.z)
    }
  }
  g.computeVertexNormals()
  return g
}

function handShape(kind: 'hour' | 'minute' | 'second' | 'gmt' | 'chrono', mercedes: boolean) {
  const s = new THREE.Shape()
  if (kind === 'hour') {
    const w = 0.065
    s.moveTo(-w, -0.15)
    s.lineTo(w, -0.15)
    s.lineTo(w, mercedes ? 0.62 : 0.78)
    s.lineTo(0, mercedes ? 0.68 : 0.9)
    s.lineTo(-w, mercedes ? 0.62 : 0.78)
    s.closePath()
    if (mercedes) {
      const disc = new THREE.Shape()
      disc.absarc(0, 0.62, 0.17, 0, Math.PI * 2, false)
      const lumeDisc = new THREE.Shape()
      lumeDisc.absarc(0, 0.62, 0.12, 0, Math.PI * 2, false)
      return [s, disc, lumeDisc]
    }
  } else if (kind === 'minute') {
    const w = 0.05
    s.moveTo(-w, -0.2)
    s.lineTo(w, -0.2)
    s.lineTo(w * 0.7, 1.3)
    s.lineTo(0, 1.4)
    s.lineTo(-w * 0.7, 1.3)
    s.closePath()
  } else if (kind === 'gmt') {
    const w = 0.018
    s.moveTo(-w, -0.1)
    s.lineTo(w, -0.1)
    s.lineTo(w, 1.12)
    s.lineTo(0.09, 1.12)
    s.lineTo(0, 1.32)
    s.lineTo(-0.09, 1.12)
    s.lineTo(-w, 1.12)
    s.closePath()
  } else {
    const w = 0.012
    s.moveTo(-w, -0.35)
    s.lineTo(w, -0.35)
    s.lineTo(w, kind === 'chrono' ? 1.5 : 1.48)
    s.lineTo(-w, kind === 'chrono' ? 1.5 : 1.48)
    s.closePath()
    if (kind === 'second') {
      const dot = new THREE.Shape()
      dot.absarc(0, 1.05, 0.075, 0, Math.PI * 2, false)
      return [s, dot]
    }
  }
  return [s]
}

function extrude(shapes: THREE.Shape[], depth = 0.015) {
  return new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 24 })
}

type Props = {
  look: WatchLook
  onPart?: (part: WatchPart) => void
  hovered?: WatchPart | null
  /** Hora estática (para renders); por padrão acompanha o relógio real. */
  frozenTime?: { h: number; m: number; s: number }
  showBracelet?: boolean
}

export function Watch3D({ look, onPart, frozenTime, showBracelet = true }: Props) {
  const m = useMaterials(look)
  const hourRef = useRef<THREE.Group>(null)
  const minRef = useRef<THREE.Group>(null)
  const secRef = useRef<THREE.Group>(null)
  const gmtRef = useRef<THREE.Group>(null)
  const diver = look.bezel === 'ceramic' || look.bezel === 'gmt'
  const mercedes = diver

  const geo = useMemo(() => {
    const caseG = lathe([
      [0, -0.62], [1.5, -0.62], [1.72, -0.56], [1.9, -0.38], [1.97, -0.12], [1.96, 0.1], [1.9, 0.19], [1.6, 0.2],
    ])
    const bezelG =
      look.bezel === 'fluted'
        ? fluted(lathe([[1.6, 0.19], [1.93, 0.19], [1.97, 0.23], [1.93, 0.3], [1.85, 0.37], [1.76, 0.42], [1.66, 0.44], [1.6, 0.43]], 432))
        : lathe([[1.6, 0.19], [1.95, 0.19], [2.0, 0.26], [1.98, 0.36], [1.92, 0.41], [1.6, 0.41]])
    const insertG = new THREE.RingGeometry(1.6, 1.905, 128, 1)
    const flangeG = new THREE.CylinderGeometry(1.6, 1.52, 0.32, 96, 1, true)
    flangeG.rotateX(Math.PI / 2)
    const dialG = new THREE.CircleGeometry(1.53, 128)
    const crystalG = new THREE.CylinderGeometry(1.62, 1.62, 0.06, 96)
    crystalG.rotateX(Math.PI / 2)
    const crownG = new THREE.CylinderGeometry(0.27, 0.27, 0.32, 28)
    crownG.rotateZ(Math.PI / 2)
    const lugG = new RoundedBoxGeometry(0.36, 0.82, 0.44, 4, 0.13)
    const indexBaton = new RoundedBoxGeometry(0.075, 0.28, 0.05, 2, 0.015)
    const indexDouble = new RoundedBoxGeometry(0.06, 0.28, 0.05, 2, 0.015)
    const dotG = new THREE.CylinderGeometry(0.09, 0.09, 0.05, 32)
    dotG.rotateX(Math.PI / 2)
    const dotRim = new THREE.TorusGeometry(0.095, 0.014, 8, 32)
    const tri = new THREE.Shape()
    tri.moveTo(-0.13, 0.13)
    tri.lineTo(0.13, 0.13)
    tri.lineTo(0, -0.13)
    tri.closePath()
    const triG = extrude([tri], 0.04)
        const guardG = new RoundedBoxGeometry(0.3, 0.24, 0.44, 3, 0.09)
    const cyclopsG = new THREE.CylinderGeometry(0.25, 0.25, 0.08, 48)
    cyclopsG.rotateX(Math.PI / 2)
    return { caseG, bezelG, insertG, flangeG, dialG, crystalG, crownG, lugG, indexBaton, indexDouble, dotG, dotRim, triG, guardG, cyclopsG }
  }, [look.bezel])

  const hands = useMemo(
    () => ({
      hour: handShape('hour', mercedes).map((s, i) => ({ g: extrude([s], 0.016), lume: i === 2 })),
      minute: extrude(handShape('minute', mercedes), 0.016),
      second: handShape('second', false).map((s) => extrude([s], 0.01)),
      gmt: extrude(handShape('gmt', false), 0.01),
    }),
    [mercedes],
  )

  useFrame(() => {
    const now = new Date()
    const h = frozenTime?.h ?? now.getHours()
    const mi = frozenTime?.m ?? now.getMinutes()
    const s = frozenTime?.s ?? now.getSeconds() + now.getMilliseconds() / 1000
    // ponteiro de segundos varre (8 batidas/s), não salta
    const sec = frozenTime ? s : Math.floor(s * 8) / 8
    if (hourRef.current) hourRef.current.rotation.z = -(((h % 12) + mi / 60) / 12) * Math.PI * 2
    if (minRef.current) minRef.current.rotation.z = -((mi + s / 60) / 60) * Math.PI * 2
    if (secRef.current) secRef.current.rotation.z = -(sec / 60) * Math.PI * 2
    if (gmtRef.current) gmtRef.current.rotation.z = -((((h + 3) % 24) + mi / 60) / 24) * Math.PI * 2
  })

  const click = (part: WatchPart) => (e: ThreeEvent<MouseEvent>) => {
    if (!onPart) return
    e.stopPropagation()
    onPart(part)
  }

  const indexR = 1.3
  const indices = Array.from({ length: 12 }, (_, i) => i)

  return (
    <group>
      {/* Caixa */}
      <mesh geometry={geo.caseG} material={m.polished} castShadow onClick={click('case')} />
      {[-1, 1].map((sy) =>
        [-1, 1].map((sx) => (
          <mesh
            key={`${sx}${sy}`}
            geometry={geo.lugG}
            material={m.brushed}
            position={[sx * 1.2, sy * 1.86, -0.16]}
            rotation={[sy * 0.12, 0, 0]}
            castShadow
            onClick={click('case')}
          />
        )),
      )}
      {/* Proteções da coroa nos modelos de mergulho */}
      {diver &&
        [-1, 1].map((sy) => (
          <mesh key={sy} geometry={geo.guardG} position={[1.93, sy * 0.4, -0.12]} material={m.brushed} onClick={click('crown')} />
        ))}
      {/* Coroa */}
      <mesh geometry={geo.crownG} material={m.polished} position={[2.12, 0, -0.12]} castShadow onClick={click('crown')} />
      <mesh position={[2.3, 0, -0.12]} rotation={[0, 0, Math.PI / 2]} material={m.brushed} onClick={click('crown')}>
        <cylinderGeometry args={[0.24, 0.27, 0.05, 28]} />
      </mesh>

      {/* Luneta */}
      <group onClick={click('bezel')}>
        <mesh geometry={geo.bezelG} material={look.bezel === 'fluted' || look.bezel === 'bidirectional' ? m.polished : m.brushed} castShadow />
        {look.bezel === 'fluted' ? null : (
          <mesh geometry={geo.insertG} material={m.insert} position={[0, 0, 0.412]} />
        )}
      </group>

      {/* Réhaut, mostrador, índices */}
      <mesh geometry={geo.flangeG} material={m.dark} position={[0, 0, 0.21]} />
      <group onClick={click('dial')}>
        <mesh geometry={geo.dialG} material={m.dial} position={[0, 0, 0.05]} receiveShadow />
        {indices.map((i) => {
          const a = (i / 12) * Math.PI * 2
          const x = Math.sin(a) * indexR
          const y = Math.cos(a) * indexR
          if (look.date && i === 3) return null
          if (look.dayDate && i === 0) return null
          if (look.chrono && (i === 3 || i === 6 || i === 9)) {
            return <mesh key={i} geometry={geo.indexBaton} material={m.handMetal} position={[Math.sin(a) * 1.38, Math.cos(a) * 1.38, 0.08]} rotation={[0, 0, -a]} scale={[1, 0.45, 1]} />
          }
          if (diver) {
            if (i === 0)
              return (
                <group key={i} position={[x, y + 0.02, 0.06]}>
                  <mesh geometry={geo.triG} material={m.handMetal} scale={1.1} />
                  <mesh geometry={geo.triG} material={m.lume} scale={0.75} position={[0, 0.01, 0.01]} />
                </group>
              )
            if (i === 6 || i === 9 || (i === 3 && !look.date))
              return (
                <group key={i} position={[x, y, 0.08]} rotation={[0, 0, -a]}>
                  <mesh geometry={geo.indexBaton} material={m.handMetal} scale={[1.6, 1.05, 1]} />
                  <mesh geometry={geo.indexBaton} material={m.lume} scale={[1.05, 0.85, 1.1]} />
                </group>
              )
            return (
              <group key={i} position={[x, y, 0.08]}>
                <mesh geometry={geo.dotRim} material={m.handMetal} />
                <mesh geometry={geo.dotG} material={m.lume} />
              </group>
            )
          }
          if (i === 0)
            return (
              <group key={i} position={[x, y, 0.08]}>
                <mesh geometry={geo.indexDouble} material={m.handMetal} position={[-0.06, 0, 0]} />
                <mesh geometry={geo.indexDouble} material={m.handMetal} position={[0.06, 0, 0]} />
              </group>
            )
          return <mesh key={i} geometry={geo.indexBaton} material={m.handMetal} position={[x, y, 0.08]} rotation={[0, 0, -a]} />
        })}
      </group>

      {/* Ponteiros */}
      <group position={[0, 0, 0.1]}>
        {look.bezel === 'gmt' && (
          <group ref={gmtRef} position={[0, 0, 0]}>
            <mesh geometry={hands.gmt} material={m.red} />
          </group>
        )}
        <group ref={hourRef} position={[0, 0, 0.03]}>
          {hands.hour.map((h, i) => (
            <mesh key={i} geometry={h.g} material={h.lume ? m.lume : m.handMetal} position={[0, 0, h.lume ? 0.006 : 0]} />
          ))}
        </group>
        <group ref={minRef} position={[0, 0, 0.06]}>
          <mesh geometry={hands.minute} material={m.handMetal} />
        </group>
        <group ref={secRef} position={[0, 0, 0.09]}>
          {hands.second.map((g, i) => (
            <mesh key={i} geometry={g} material={m.handMetal} />
          ))}
        </group>
        {look.chrono &&
          [
            [0.64, 0, 0.6],
            [0, -0.64, 2.2],
            [-0.64, 0, 4.1],
          ].map(([x, y, r], i) => (
            <group key={i} position={[x, y, -0.02]} rotation={[0, 0, -r]}>
              <mesh position={[0, 0.12, 0]} material={m.handMetal}>
                <boxGeometry args={[0.022, 0.28, 0.01]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={m.handMetal}>
                <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
              </mesh>
            </group>
          ))}
        <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]} material={m.handMetal}>
          <cylinderGeometry args={[0.045, 0.045, 0.04, 20]} />
        </mesh>
      </group>

      {/* Vidro de safira e lente Cyclope */}
      <mesh geometry={geo.crystalG} material={m.glass} position={[0, 0, 0.41]} onClick={click('crystal')} renderOrder={2} />
      {look.date && <mesh geometry={geo.cyclopsG} material={m.cyclops} position={[1.08, 0, 0.47]} renderOrder={3} />}

      {showBracelet && <Bracelet look={look} polished={m.linkPolished} brushed={m.brushed} onClick={click('bracelet')} />}
    </group>
  )
}

function Bracelet({
  look,
  polished,
  brushed,
  onClick,
}: {
  look: WatchLook
  polished: THREE.Material
  brushed: THREE.Material
  onClick: (e: ThreeEvent<MouseEvent>) => void
}) {
  const pieces = useMemo(() => {
    // larguras relativas das peças de cada elo, do centro para fora
    if (look.bracelet === 'jubilee')
      return [
        { w: 0.3, kind: 'p' },
        { w: 0.24, kind: 'p' },
        { w: 0.5, kind: 'b' },
      ]
    if (look.bracelet === 'president')
      return [
        { w: 0.6, kind: 'p' },
        { w: 0.62, kind: 'pr' },
      ]
    return [
      { w: 0.66, kind: 'b' },
      { w: 0.66, kind: 'b' },
    ]
  }, [look.bracelet])

  const linkLen = look.bracelet === 'jubilee' ? 0.32 : 0.5
  const R = 3.1
  const count = look.bracelet === 'jubilee' ? 13 : 9

  const geos = useMemo(() => {
    const map = new Map<string, THREE.BufferGeometry>()
    const make = (w: number, l: number, round: number) => {
      const k = `${w}-${l}-${round}`
      if (!map.has(k)) map.set(k, new RoundedBoxGeometry(w, l, 0.24, 4, round))
      return map.get(k)!
    }
    return { make }
  }, [])

  const links = []
  for (const sy of [-1, 1]) {
    for (let i = 0; i < count; i++) {
      const theta = (i * (linkLen + 0.02)) / R + 0.05
      const y = sy * (2.3 + R * Math.sin(theta))
      const z = -0.3 - R * (1 - Math.cos(theta))
      const taper = 1 - (i / count) * 0.14
      // posições das peças a partir do centro
      const row: { x: number; w: number; kind: string }[] = []
      if (look.bracelet === 'jubilee') {
        const p = pieces
        row.push({ x: 0, w: p[0].w, kind: 'p' })
        row.push({ x: (p[0].w / 2 + p[1].w / 2 + 0.01), w: p[1].w, kind: 'p' }, { x: -(p[0].w / 2 + p[1].w / 2 + 0.01), w: p[1].w, kind: 'p' })
        const off = p[0].w / 2 + p[1].w + p[2].w / 2 + 0.02
        row.push({ x: off, w: p[2].w, kind: 'b' }, { x: -off, w: p[2].w, kind: 'b' })
      } else if (look.bracelet === 'president') {
        row.push({ x: 0, w: 0.6, kind: 'p' }, { x: 0.62, w: 0.62, kind: 'pr' }, { x: -0.62, w: 0.62, kind: 'pr' })
      } else {
        row.push({ x: 0, w: 0.62, kind: 'b' }, { x: 0.65, w: 0.66, kind: 'b' }, { x: -0.65, w: 0.66, kind: 'b' })
      }
      const offsetY = look.bracelet === 'jubilee' && i % 2 ? 0.08 : 0
      links.push(
        <group key={`${sy}-${i}`} position={[0, y, z]} rotation={[sy * theta, 0, 0]} scale={[taper, 1, 1]}>
          {row.map((p, j) => (
            <mesh
              key={j}
              geometry={geos.make(p.w, linkLen * (p.kind === 'p' && look.bracelet === 'jubilee' ? 0.8 : 1), p.kind === 'pr' ? 0.11 : look.bracelet === 'jubilee' ? 0.09 : 0.07)}
              material={p.kind === 'b' ? brushed : polished}
              position={[p.x, j > 0 && j < 3 && look.bracelet === 'jubilee' ? sy * offsetY : 0, p.kind === 'p' && look.bracelet !== 'jubilee' ? 0.02 : 0]}
              castShadow
            />
          ))}
        </group>,
      )
    }
  }
  return <group onClick={onClick}>{links}</group>
}
