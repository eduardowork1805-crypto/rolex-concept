import * as THREE from 'three'
import type { WatchLook } from '@/lib/watches'

const cache = new Map<string, THREE.CanvasTexture>()

function make(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const hit = cache.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  draw(ctx, size)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  cache.set(key, t)
  return t
}

const luminance = (hex: string) => {
  const c = new THREE.Color(hex)
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
}

/** Mostrador: cor com raio de sol, trilho de minutos e janelas. */
export function dialTexture(look: WatchLook) {
  const key = `dial-${look.dial}-${look.chrono}-${look.dayDate}-${look.date}`
  return make(key, 1024, (ctx, s) => {
    const r = s / 2
    const base = new THREE.Color(look.dial)
    const light = luminance(look.dial) > 0.5
    ctx.fillStyle = look.dial
    ctx.fillRect(0, 0, s, s)
    // raio de sol: fatias alternadas, muito sutis
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(r, r)
      ctx.arc(r, r, r, a, a + Math.PI / 180)
      const k = 0.5 + 0.5 * Math.sin(a * 2)
      const c = base.clone().offsetHSL(0, 0, (k - 0.5) * (light ? 0.05 : 0.08))
      ctx.fillStyle = `#${c.getHexString()}`
      ctx.fill()
    }
    const vign = ctx.createRadialGradient(r, r, r * 0.2, r, r, r)
    vign.addColorStop(0, 'rgba(255,255,255,0.05)')
    vign.addColorStop(1, 'rgba(0,0,0,0.25)')
    ctx.fillStyle = vign
    ctx.fillRect(0, 0, s, s)

    const ink = light ? '#1a1a1a' : '#e9e6dc'
    ctx.strokeStyle = ink
    // trilho de minutos
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2
      const major = i % 5 === 0
      const r1 = r * 0.955
      const r2 = r * (major ? 0.91 : 0.93)
      ctx.lineWidth = major ? 4 : 2
      ctx.beginPath()
      ctx.moveTo(r + Math.sin(a) * r1, r - Math.cos(a) * r1)
      ctx.lineTo(r + Math.sin(a) * r2, r - Math.cos(a) * r2)
      ctx.stroke()
    }
    if (look.chrono) {
      // três subdiais: 3, 6 e 9 horas
      ;[
        [r * 0.42, 0],
        [0, r * 0.42],
        [-r * 0.42, 0],
      ].forEach(([dx, dy]) => {
        const cx = r + dx
        const cy = r + dy
        const sr = r * 0.2
        ctx.fillStyle = light ? '#111214' : '#f0ede4'
        ctx.globalAlpha = light ? 1 : 0.08
        ctx.beginPath()
        ctx.arc(cx, cy, sr, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
        ctx.strokeStyle = light ? '#c7c3b8' : '#cfcac0'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(cx, cy, sr, 0, Math.PI * 2)
        ctx.stroke()
        for (let i = 0; i < 30; i++) {
          const a = (i / 30) * Math.PI * 2
          ctx.lineWidth = i % 5 === 0 ? 3 : 1.5
          ctx.beginPath()
          ctx.moveTo(cx + Math.sin(a) * sr * 0.98, cy - Math.cos(a) * sr * 0.98)
          ctx.lineTo(cx + Math.sin(a) * sr * (i % 5 === 0 ? 0.8 : 0.88), cy - Math.cos(a) * sr * (i % 5 === 0 ? 0.8 : 0.88))
          ctx.stroke()
        }
      })
    }
    if (look.date) {
      ctx.fillStyle = '#f4f2ec'
      ctx.fillRect(r + r * 0.62, r - r * 0.075, r * 0.2, r * 0.15)
      ctx.fillStyle = '#111'
      ctx.font = `600 ${r * 0.11}px "Helvetica Neue", Arial, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(new Date().getDate()), r + r * 0.72, r + 2)
    }
    if (look.dayDate) {
      const days = ['DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO']
      ctx.save()
      ctx.translate(r, r)
      ctx.strokeStyle = '#f4f2ec'
      ctx.lineWidth = r * 0.12
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.62, -Math.PI / 2 - 0.42, -Math.PI / 2 + 0.42)
      ctx.stroke()
      ctx.fillStyle = '#111'
      ctx.font = `600 ${r * 0.075}px "Helvetica Neue", Arial, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const txt = days[new Date().getDay()]
      const span = 0.075 * txt.length * 0.85
      ;[...txt].forEach((ch, i) => {
        const a = -span / 2 + (i + 0.5) * (span / txt.length)
        ctx.save()
        ctx.rotate(a)
        ctx.fillText(ch, 0, -r * 0.62)
        ctx.restore()
      })
      ctx.restore()
    }
  })
}

/** Inserto da luneta, desenhado em coordenadas polares sobre um quadrado. */
export function bezelTexture(look: WatchLook) {
  const key = `bezel-${look.bezel}-${look.bezelColor}-${look.bezelColor2}`
  return make(key, 1024, (ctx, s) => {
    const r = s / 2
    const rOuter = r
    const rInner = r * 0.84
    ctx.translate(r, r)
    if (look.bezel === 'gmt' && look.bezelColor2) {
      // 6h→18h (dia) fica na metade de baixo; 18h→6h (noite) na de cima
      ctx.fillStyle = look.bezelColor2
      ctx.beginPath()
      ctx.arc(0, 0, rOuter, Math.PI, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = look.bezelColor
      ctx.beginPath()
      ctx.arc(0, 0, rOuter, 0, Math.PI)
      ctx.fill()
    } else {
      ctx.fillStyle = look.bezelColor
      ctx.beginPath()
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2)
      ctx.fill()
    }
    const gold = look.metal === 'steel' || look.metal === 'rolesium' ? '#e7e3d8' : '#e3c07a'
    const ink = look.bezel === 'bidirectional' ? '#2b2e31' : gold
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const mid = (rOuter + rInner) / 2
    const put = (txt: string, a: number, size: number) => {
      ctx.save()
      ctx.rotate(a)
      ctx.translate(0, -mid)
      ctx.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`
      ctx.fillText(txt, 0, 0)
      ctx.restore()
    }
    if (look.bezel === 'ceramic' || look.bezel === 'bidirectional') {
      for (let m = 0; m < 60; m++) {
        const a = (m / 60) * Math.PI * 2
        if (m === 0) {
          ctx.save()
          ctx.rotate(0)
          ctx.beginPath()
          ctx.moveTo(-28, -rOuter + 30)
          ctx.lineTo(28, -rOuter + 30)
          ctx.lineTo(0, -rInner - 10)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        } else if (m % 10 === 0) put(String(m), a, 70)
        else if (m < 15 || m % 5 === 0) {
          ctx.save()
          ctx.rotate(a)
          ctx.lineWidth = m < 15 ? 6 : 12
          ctx.beginPath()
          ctx.moveTo(0, -rOuter + 25)
          ctx.lineTo(0, -rOuter + (m % 5 === 0 ? 70 : 50))
          ctx.stroke()
          ctx.restore()
        }
      }
    } else if (look.bezel === 'gmt') {
      for (let h = 0; h < 24; h++) {
        const a = (h / 24) * Math.PI * 2
        if (h === 0) {
          ctx.beginPath()
          ctx.moveTo(-26, -rOuter + 28)
          ctx.lineTo(26, -rOuter + 28)
          ctx.lineTo(0, -rInner - 8)
          ctx.closePath()
          ctx.fill()
        } else if (h % 2 === 0) put(String(h), a, 64)
        else {
          ctx.save()
          ctx.rotate(a)
          ctx.beginPath()
          ctx.arc(0, -mid, 9, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        }
      }
    } else if (look.bezel === 'tachymeter') {
      const marks = [400, 300, 240, 200, 180, 160, 140, 120, 110, 100, 90, 80, 70, 65, 60]
      marks.forEach((v) => {
        const sec = 3600 / v
        const a = (sec / 60) * Math.PI * 2
        put(String(v), a, 46)
      })
    }
  })
}

export function brushedTexture() {
  return make('brushed', 512, (ctx, s) => {
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, s, s)
    for (let i = 0; i < 4000; i++) {
      const y = Math.random() * s
      const g = 110 + Math.random() * 40
      ctx.fillStyle = `rgba(${g},${g},${g},0.35)`
      ctx.fillRect(0, y, s, 0.6 + Math.random())
    }
  })
}
