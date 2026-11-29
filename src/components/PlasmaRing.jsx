import { useEffect, useRef } from 'react'
import './PlasmaRing.css'

// Plasma Ring by Originkit, adapted to a small, decorative Canvas 2D layer.
const TAU = Math.PI * 2
const SIZE = 56
const CENTER = SIZE / 2
const RADIUS = 22.5
const COLORS = ['252, 218, 139', '230, 164, 73', '146, 114, 255']
const OPACITIES = [0.18, 0.34, 0.59, 0.92]
const strokes = COLORS.map(color => OPACITIES.map(opacity => `rgba(${color}, ${opacity})`))

function spherePoint(latitude, longitude) {
  const x = Math.cos(latitude) * Math.cos(longitude)
  const y = Math.sin(latitude)
  const z = Math.cos(latitude) * Math.sin(longitude)
  const phaseA = 13 * x + 9 * y
  const phaseB = 8 * z
  return {
    x, y, z,
    sinA: Math.sin(phaseA), cosA: Math.cos(phaseA),
    sinB: Math.sin(phaseB), cosB: Math.cos(phaseB),
  }
}

const curves = [
  ...Array.from({ length: 11 }, (_, row) =>
    Array.from({ length: 49 }, (_, step) =>
      spherePoint((row - 5) * Math.PI / 12, step * TAU / 48))),
  ...Array.from({ length: 18 }, (_, column) =>
    Array.from({ length: 25 }, (_, step) =>
      spherePoint((step / 24 - 0.5) * Math.PI, column * TAU / 18))),
]

export default function PlasmaRing() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const button = canvas.parentElement
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(SIZE * ratio)
    canvas.height = Math.round(SIZE * ratio)
    ctx.setTransform(canvas.width / SIZE, 0, 0, canvas.height / SIZE, 0, 0)
    ctx.lineWidth = 0.65

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const paths = COLORS.map(() => OPACITIES.map(() => null))
    let frame = 0
    let elapsed = 0
    let previous = 0
    let target = 0
    let hover = 0
    let direction = 0

    function draw() {
      const yaw = elapsed * 0.00125
      const cos = Math.cos(yaw)
      const sin = Math.sin(yaw)
      const sinA = Math.sin(elapsed * 0.005)
      const cosA = Math.cos(elapsed * 0.005)
      const sinB = Math.sin(elapsed * 0.003)
      const cosB = Math.cos(elapsed * 0.003)
      const aimX = Math.cos(direction)
      const aimY = Math.sin(direction)
      ctx.clearRect(0, 0, SIZE, SIZE)
      paths.forEach(bands => bands.forEach((_, index) => { bands[index] = new Path2D() }))

      for (const curve of curves) {
        let lastX = CENTER
        let lastY = CENTER
        for (let step = 0; step < curve.length; step++) {
          const vertex = curve[step]
          const { x, y, z } = vertex
          const rotatedX = x * cos + z * sin
          const rotatedZ = z * cos - x * sin
          const screenY = -0.94 * y + 0.34 * rotatedZ
          const depth = 0.34 * y + 0.94 * rotatedZ
          const wave = 2.5 * (vertex.sinA * cosA + vertex.cosA * sinA) * (vertex.cosB * cosB + vertex.sinB * sinB)
          const bulge = hover ? hover * 2.4 * Math.max(0, rotatedX * aimX + screenY * aimY) ** 6 : 0
          const radius = RADIUS + wave + bulge
          const px = CENTER + rotatedX * radius
          const py = CENTER + screenY * radius
          const rim = (1 - Math.abs(depth)) ** 2.8
          if (step && rim > 0.1) {
            const color = Math.min(2, Math.floor((screenY + 1) * 1.5))
            const strength = Math.min(3, Math.floor(rim * 4))
            const path = paths[color][strength]
            path.moveTo(lastX, lastY)
            path.lineTo(px, py)
          }
          lastX = px
          lastY = py
        }
      }

      paths.forEach((bands, color) => bands.forEach((path, band) => {
        ctx.strokeStyle = strokes[color][band]
        ctx.stroke(path)
      }))
    }

    function tick(now) {
      frame = 0
      if (document.hidden || preference.matches) return
      const delta = now - previous
      if (delta >= 32) {
        previous = now
        elapsed += Math.min(delta, 48)
        hover += (target - hover) * 0.25
        if (!target && hover < 0.001) hover = 0
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    function start() {
      if (frame || document.hidden || preference.matches) return
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function aim(event) {
      if (event.pointerType === 'touch') return
      const box = button.getBoundingClientRect()
      direction = Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2)
      target = 1
      start()
    }

    function leave() {
      target = 0
      start()
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      target = 0
      hover = 0
      draw()
      start()
    }

    reset()
    button.addEventListener('pointerenter', aim)
    button.addEventListener('pointermove', aim)
    button.addEventListener('pointerleave', leave)
    preference.addEventListener('change', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      cancelAnimationFrame(frame)
      button.removeEventListener('pointerenter', aim)
      button.removeEventListener('pointermove', aim)
      button.removeEventListener('pointerleave', leave)
      preference.removeEventListener('change', reset)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [])

  return <canvas ref={canvasRef} className="plasma-ring" aria-hidden="true" />
}
