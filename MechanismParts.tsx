'use client'

import { useMemo, useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

/** Roda dentada extrudada com dentes, furo central e braços vazados. */
function gearGeometry(r: number, teeth: number, depth = 0.06, spokes = 4) {
  const s = new THREE.Shape()
  const tooth = r * 0.09
  const steps = teeth * 4
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const phase = i % 4
    const rr = phase === 1 || phase === 2 ? r + tooth : r
    const x = Math.cos(a) * rr
    const y = Math.sin(a) * rr
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  // vazados entre os braços
  if (spokes > 0 && r > 0.25) {
    for (let k = 0; k < spokes; k++) {
      const a0 = (k / spokes) * Math.PI * 2 + 0.22
      const a1 = ((k + 1) / spokes) * Math.PI * 2 - 0.22
      const h = new THREE.Path()
      h.absarc(0, 0, r * 0.78, a0, a1, false)
      h.absarc(0, 0, r * 0.3, a1, a0, true)
      h.closePath()
      s.holes.push(h)
    }
  }
  const hub = new THREE.Path()
  hub.absarc(0, 0, r * 0.08 + 0.02, 0, Math.PI * 2, true)
  s.holes.push(hub)
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 6 })
  g.translate(0, 0, -depth / 2)
  return g
}

function lathe(points: [number, number][], segments = 96) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments)
  g.rotateX(Math.PI / 2)
  return g
}

type Part = {
  id: string
  label?: string
  assembled: [number, number, number]
  exploded: [number, number, number]
  rotExploded?: [number, number, number]
  delay: number
  spin?: number
  node: React.ReactNode
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

type Pose = { rot: [number, number, number]; scale: number }

export function Mechanism({
  progress,
  reduce,
  from,
  to,
  showLabels = true,
}: {
  showLabels?: boolean
  progress: MutableRefObject<number>
  reduce: boolean
  /** pose do conjunto explodido e do relógio montado */
  from?: Pose
  to?: Pose
}) {
  const root = useRef<THREE.Group>(null)
  const mats = useMemo(() => {
    const steel = new THREE.MeshPhysicalMaterial({ color: '#d9dbde', metalness: 1, roughness: 0.14, envMapIntensity: 1.2 })
    const brushed = new THREE.MeshPhysicalMaterial({ color: '#cfd2d5', metalness: 1, roughness: 0.34 })
    const gold = new THREE.MeshPhysicalMaterial({ color: '#d7b36a', metalness: 1, roughness: 0.22 })
    const pink = new THREE.MeshPhysicalMaterial({ color: '#d99c8a', metalness: 1, roughness: 0.3 }) // pontes em níquel-fosforo/cobre
    const ruby = new THREE.MeshPhysicalMaterial({ color: '#b3122a', roughness: 0.05, transmission: 0, clearcoat: 1, emissive: '#3a0008', emissiveIntensity: 0.4 })
    const blue = new THREE.MeshStandardMaterial({ color: '#4d7bd6', metalness: 0.8, roughness: 0.25, emissive: '#10244f', emissiveIntensity: 0.3 })
    const dial = new THREE.MeshPhysicalMaterial({ color: '#0d0f10', metalness: 0.3, roughness: 0.35, clearcoat: 1 })
    const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0, clearcoat: 1, depthWrite: false })
    const ceramic = new THREE.MeshPhysicalMaterial({ color: '#0e1012', metalness: 0.2, roughness: 0.15, clearcoat: 1 })
    return { steel, brushed, gold, pink, ruby, blue, dial, glass, ceramic }
  }, [])

  const g = useMemo(() => {
    const hair = new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 400 }, (_, i) => {
        const t = i / 400
        const a = t * Math.PI * 2 * 13
        const r = 0.05 + t * 0.32
        return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)
      }),
    )
    const rotor = new THREE.Shape()
    rotor.absarc(0, 0, 1.45, Math.PI * 0.05, Math.PI * 0.95, false)
    rotor.absarc(0, 0, 0.22, Math.PI * 0.95, Math.PI * 0.05, true)
    const rotorG = new THREE.ExtrudeGeometry(rotor, { depth: 0.07, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, curveSegments: 48 })
    const plate = new THREE.Shape()
    plate.absarc(0, 0, 1.5, 0, Math.PI * 2, false)
    ;[
      [-0.5, 0.4, 0.62],
      [0.55, 0.45, 0.4],
      [-0.6, -0.6, 0.52],
      [0.62, -0.22, 0.34],
    ].forEach(([x, y, r]) => {
      const h = new THREE.Path()
      h.absarc(x, y, r, 0, Math.PI * 2, true)
      plate.holes.push(h)
    })
    const plateG = new THREE.ExtrudeGeometry(plate, { depth: 0.1, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, curveSegments: 64 })
    const bridge = new THREE.Shape()
    bridge.moveTo(-1.3, 0.55)
    bridge.quadraticCurveTo(0, 1.1, 1.25, 0.5)
    bridge.lineTo(1.0, 0.25)
    bridge.quadraticCurveTo(0, 0.7, -1.05, 0.25)
    bridge.closePath()
    const bridgeG = new THREE.ExtrudeGeometry(bridge, { depth: 0.07, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, curveSegments: 32 })
    return {
      barrel: gearGeometry(0.58, 60, 0.12, 5),
      center: gearGeometry(0.46, 64, 0.05, 4),
      third: gearGeometry(0.36, 50, 0.05, 4),
      fourth: gearGeometry(0.31, 48, 0.05, 4),
      escape: gearGeometry(0.17, 20, 0.04, 0),
      hair,
      rotorG,
      plateG,
      bridgeG,
      caseG: lathe([[1.5, -0.6], [1.72, -0.56], [1.9, -0.38], [1.97, -0.12], [1.96, 0.1], [1.9, 0.19], [1.6, 0.2], [1.6, -0.6]]),
      backG: lathe([[0, -0.08], [1.55, -0.08], [1.72, 0], [1.72, 0.06], [0, 0.06]]),
      bezelG: lathe([[1.6, 0.0], [1.95, 0.0], [2.0, 0.07], [1.98, 0.17], [1.92, 0.22], [1.6, 0.22]]),
    }
  }, [])

  const parts: Part[] = [
    { id: 'back', label: 'Fundo da caixa', assembled: [0, 0, -0.66], exploded: [0, 0, -7.2], delay: 0.0, node: <mesh geometry={g.backG} material={mats.brushed} /> },
    {
      id: 'rotor',
      label: 'Rotor Perpetual',
      assembled: [0, 0, -0.48],
      exploded: [-1.2, 0.6, -5.6],
      rotExploded: [0.4, -0.5, 0.6],
      delay: 0.04,
      spin: 0.25,
      node: (
        <group>
          <mesh geometry={g.rotorG} material={mats.pink} position={[0, 0, -0.035]} />
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.ruby}>
            <cylinderGeometry args={[0.12, 0.12, 0.1, 24]} />
          </mesh>
        </group>
      ),
    },
    {
      id: 'bridge',
      label: 'Ponte do rotor',
      assembled: [0, 0, -0.36],
      exploded: [1.4, 1.2, -4.4],
      rotExploded: [0.2, 0.6, -0.3],
      delay: 0.08,
      node: (
        <group>
          <mesh geometry={g.bridgeG} material={mats.pink} />
          {[[-1.15, 0.42], [1.1, 0.38], [0, 0.85]].map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={mats.ruby}>
              <cylinderGeometry args={[0.05, 0.05, 0.03, 16]} />
            </mesh>
          ))}
        </group>
      ),
    },
    {
      id: 'barrel',
      label: 'Tambor da mola principal',
      assembled: [-0.5, 0.4, -0.22],
      exploded: [-2.8, 1.6, -3.2],
      rotExploded: [0.5, 0.4, 0],
      delay: 0.12,
      spin: 0.02,
      node: <mesh geometry={g.barrel} material={mats.gold} />,
    },
    {
      id: 'train',
      label: 'Trem de engrenagens',
      assembled: [0, 0, -0.2],
      exploded: [2.4, -0.4, -2.2],
      rotExploded: [-0.3, 0.5, 0.2],
      delay: 0.16,
      node: null,
    },
    {
      id: 'balance',
      label: 'Balanço e espiral Parachrom',
      assembled: [-0.6, -0.6, -0.16],
      exploded: [-2.6, -1.8, -1.4],
      rotExploded: [0.6, -0.3, 0],
      delay: 0.2,
      node: null,
    },
    { id: 'plate', label: 'Platina', assembled: [0, 0, -0.32], exploded: [0, 0, -0.9], delay: 0.24, node: <mesh geometry={g.plateG} material={mats.pink} position={[0, 0, -0.05]} /> },
    { id: 'dial', label: 'Mostrador', assembled: [0, 0, 0.05], exploded: [0, 0, 1.0], delay: 0.3, node: <DialPart mat={mats.dial} gold={mats.steel} /> },
    { id: 'hands', label: 'Ponteiros', assembled: [0, 0, 0.12], exploded: [0.6, -0.4, 2.2], rotExploded: [0, 0, 0.6], delay: 0.36, node: <HandsPart mat={mats.steel} /> },
    { id: 'case', label: 'Caixa Oyster', assembled: [0, 0, 0], exploded: [0, 0, 3.4], delay: 0.42, node: <mesh geometry={g.caseG} material={mats.steel} /> },
    {
      id: 'crown',
      label: 'Coroa rosqueada',
      assembled: [2.12, 0, -0.12],
      exploded: [4.4, 0, -0.12],
      delay: 0.46,
      spin: 0,
      node: (
        <mesh rotation={[0, 0, Math.PI / 2]} material={mats.steel}>
          <cylinderGeometry args={[0.27, 0.27, 0.32, 28]} />
        </mesh>
      ),
    },
    {
      id: 'bezel',
      label: 'Luneta Cerachrom',
      assembled: [0, 0, 0.19],
      exploded: [0, 0, 4.6],
      delay: 0.5,
      node: (
        <group>
          <mesh geometry={g.bezelG} material={mats.steel} />
          <mesh position={[0, 0, 0.225]} material={mats.ceramic}>
            <ringGeometry args={[1.6, 1.905, 96]} />
          </mesh>
        </group>
      ),
    },
    {
      id: 'crystal',
      label: 'Vidro de safira',
      assembled: [0, 0, 0.42],
      exploded: [0, 0, 5.8],
      delay: 0.56,
      node: (
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.glass} renderOrder={2}>
          <cylinderGeometry args={[1.62, 1.62, 0.06, 96]} />
        </mesh>
      ),
    },
  ]

  const hairLine = useMemo(() => new THREE.Line(g.hair, new THREE.LineBasicMaterial({ color: '#7fa4ff' })), [g.hair])
  const refs = useRef<(THREE.Group | null)[]>([])
  const labels = useRef<(HTMLDivElement | null)[]>([])
  const spinners = useRef<(THREE.Object3D | null)[]>([])
  const balance = useRef<THREE.Group>(null)
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dt) => {
    const p = progress.current
    if (root.current && from && to) {
      const k = easeInOut(clamp((p - 0.45) / 0.55))
      root.current.rotation.set(
        THREE.MathUtils.lerp(from.rot[0], to.rot[0], k),
        THREE.MathUtils.lerp(from.rot[1], to.rot[1], k),
        THREE.MathUtils.lerp(from.rot[2], to.rot[2], k),
      )
      root.current.scale.setScalar(THREE.MathUtils.lerp(from.scale, to.scale, k))
    }
    parts.forEach((part, i) => {
      const grp = refs.current[i]
      if (!grp) return
      const t = easeInOut(clamp((p - part.delay) / 0.42))
      tmp.set(...part.exploded).lerp(new THREE.Vector3(...part.assembled), t)
      grp.position.copy(tmp)
      const re = part.rotExploded ?? [0, 0, 0]
      grp.rotation.set(re[0] * (1 - t), re[1] * (1 - t), re[2] * (1 - t))
      const lab = labels.current[i]
      if (lab) lab.style.opacity = String(Math.max(0, 1 - t * 1.6))
    })
    if (reduce) return
    const time = state.clock.elapsedTime
    // engrenagens giram com relações coerentes (maior → mais lenta)
    spinners.current.forEach((o, i) => {
      if (!o) return
      const speeds = [0.04, 0.16, 0.42, 0.9, 3.2]
      o.rotation.z += (i % 2 ? -1 : 1) * speeds[i] * dt
    })
    if (balance.current) balance.current.rotation.z = Math.sin(time * Math.PI * 2 * 0.6) * 1.2
  })

  const trainIdx = parts.findIndex((p) => p.id === 'train')
  const balIdx = parts.findIndex((p) => p.id === 'balance')
  parts[trainIdx].node = (
    <group>
      {[
        { geo: g.center, pos: [0, 0, 0], mat: mats.gold },
        { geo: g.third, pos: [0.55, 0.45, 0.02], mat: mats.gold },
        { geo: g.fourth, pos: [0.62, -0.22, 0.04], mat: mats.gold },
        { geo: g.escape, pos: [0.25, -0.74, 0.06], mat: mats.blue },
      ].map((w, i) => (
        <group key={i} position={w.pos as [number, number, number]}>
          <mesh ref={(el) => void (spinners.current[i + 1] = el)} geometry={w.geo} material={w.mat} />
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]} material={mats.ruby}>
            <cylinderGeometry args={[0.045, 0.045, 0.04, 14]} />
          </mesh>
        </group>
      ))}
    </group>
  )
  parts[balIdx].node = (
    <group ref={balance}>
      <mesh material={mats.gold}>
        <torusGeometry args={[0.44, 0.035, 12, 64]} />
      </mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} rotation={[0, 0, (k / 3) * Math.PI * 2]} position={[0, 0, 0]} material={mats.gold}>
          <boxGeometry args={[0.03, 0.86, 0.02]} />
        </mesh>
      ))}
      <primitive object={hairLine} position={[0, 0, 0.03]} />
    </group>
  )
  parts[parts.findIndex((p) => p.id === 'barrel')].node = <mesh ref={(el) => void (spinners.current[0] = el)} geometry={g.barrel} material={mats.gold} />

  return (
    <group ref={root} rotation={from?.rot} scale={from?.scale}>
      {parts.map((part, i) => (
        <group key={part.id} ref={(el) => void (refs.current[i] = el)}>
          {part.node}
          {showLabels && part.label && (
            <Html position={[0, 0, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
              <div ref={(el) => void (labels.current[i] = el)} className="pointer-events-none flex -translate-y-1/2 items-center gap-2 whitespace-nowrap">
                <span className="block h-px w-8 bg-gold/70" />
                <span className="font-mono text-[10px] tracking-[0.18em] text-paper/80 uppercase">{part.label}</span>
              </div>
            </Html>
          )}
        </group>
      ))}
    </group>
  )
}

function DialPart({ mat, gold }: { mat: THREE.Material; gold: THREE.Material }) {
  return (
    <group>
      <mesh material={mat}>
        <circleGeometry args={[1.53, 96]} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.sin(a) * 1.3, Math.cos(a) * 1.3, 0.03]} rotation={[0, 0, -a]} material={gold}>
            <boxGeometry args={[0.08, 0.26, 0.04]} />
          </mesh>
        )
      })}
    </group>
  )
}

function HandsPart({ mat }: { mat: THREE.Material }) {
  return (
    <group>
      <mesh position={[0, 0.38, 0]} material={mat}>
        <boxGeometry args={[0.12, 0.85, 0.02]} />
      </mesh>
      <mesh position={[0.45, 0.45, 0.03]} rotation={[0, 0, -Math.PI / 4]} material={mat}>
        <boxGeometry args={[0.08, 1.3, 0.02]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]} material={mat}>
        <cylinderGeometry args={[0.06, 0.06, 0.06, 20]} />
      </mesh>
    </group>
  )
}
