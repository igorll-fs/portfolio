// Venom-style interaction adapted from the Originkit reference supplied for the heading.
import { useEffect, useRef } from 'react'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const reach = 165
const offsets = [-24, -15, -7, 0, 8, 17, 26]

function ribbon(context, from, control, tip, width) {
  context.beginPath()
  context.moveTo(from.x - width, from.y)
  context.quadraticCurveTo(control.x - width, control.y, tip.x, tip.y)
  context.quadraticCurveTo(control.x + width, control.y, from.x + width, from.y)
  context.closePath()
  context.fill()
}

export default function HeroVenom({ heroRef, titleRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const hero = heroRef.current
    const title = titleRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!hero || !title || !context) return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastTime
    let width = 0
    let height = 0
    let pointer = null
    let intensity = 0
    let latched = false
    let tip = null

    function draw(time) {
      frame = 0
      const dt = Math.min(32, lastTime === undefined ? 16 : time - lastTime)
      lastTime = time
      const area = hero.getBoundingClientRect()
      const heading = title.getBoundingClientRect()
      const x = heading.left - area.left
      const y = heading.top - area.top
      const center = { x: x + heading.width / 2, y: y + heading.height / 2 }
      const cursor = pointer && { x: pointer.x - area.left, y: pointer.y - area.top }
      const nearest = cursor && {
        x: clamp(cursor.x, x + 12, x + heading.width - 12),
        y: clamp(cursor.y, y + 9, y + heading.height - 9),
      }
      const distance = cursor ? Math.hypot(cursor.x - nearest.x, cursor.y - nearest.y) : Infinity
      if (!cursor || distance > reach) latched = false
      else if (distance < 65) latched = true

      const target = distance < reach ? (latched ? 1 : (1 - distance / reach) * 0.7) : 0
      intensity += (target - intensity) * (1 - Math.exp(-dt / (target ? 95 : 130)))
      context.clearRect(0, 0, width, height)
      if (intensity < 0.006 && !target) {
        tip = null
        lastTime = undefined
        return
      }

      const origin = nearest ?? center
      if (!tip) tip = { ...origin }
      const wanted = target ? cursor : origin
      const follow = 1 - Math.exp(-dt / (latched ? 55 : 110))
      tip.x += (wanted.x - tip.x) * follow
      tip.y += (wanted.y - tip.y) * follow

      const dx = tip.x - center.x
      const dy = tip.y - center.y
      const norm = Math.hypot(dx, dy) || 1
      const cross = { x: -dy / norm, y: dx / norm }
      for (const [index, offset] of offsets.entries()) {
        const spread = offset * intensity
        const end = {
          x: origin.x + (tip.x - origin.x) * intensity + cross.x * spread * 0.35,
          y: origin.y + (tip.y - origin.y) * intensity + cross.y * spread * 0.35,
        }
        const from = {
          x: clamp(origin.x + cross.x * spread, x + 7, x + heading.width - 7),
          y: clamp(origin.y + cross.y * spread, y + 7, y + heading.height - 7),
        }
        const sway = Math.sin(time / 240 + index * 1.4) * 5 * intensity
        const control = {
          x: from.x * 0.55 + end.x * 0.45 + cross.x * (spread + sway),
          y: from.y * 0.55 + end.y * 0.45 + cross.y * (spread + sway),
        }
        const gradient = context.createLinearGradient(from.x, from.y, end.x, end.y)
        gradient.addColorStop(0, 'rgba(16, 19, 27, 0.48)')
        gradient.addColorStop(0.48, 'rgba(107, 124, 151, 0.26)')
        gradient.addColorStop(1, 'rgba(193, 211, 232, 0.20)')
        context.fillStyle = gradient
        context.globalAlpha = intensity
        ribbon(context, from, control, end, index % 2 === 0 ? 9 : 4)
        context.beginPath()
        context.moveTo(from.x, from.y - 1)
        context.quadraticCurveTo(control.x, control.y - 3, end.x, end.y)
        context.strokeStyle = 'rgba(192, 211, 237, 0.24)'
        context.lineWidth = index % 2 === 0 ? 1.5 : 0.7
        context.stroke()
      }
      context.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    function resize() {
      width = hero.clientWidth
      height = hero.clientHeight
      const scale = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
    }

    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
      lastTime = undefined
      pointer = null
      tip = null
      intensity = 0
      latched = false
      context.clearRect(0, 0, width, height)
    }

    function move(event) {
      if (preference.matches || event.pointerType === 'touch') return
      pointer = { x: event.clientX, y: event.clientY }
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function leave() {
      pointer = null
    }

    const observer = new ResizeObserver(resize)
    resize()
    observer.observe(hero)
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', leave)
    window.addEventListener('blur', stop)
    preference.addEventListener('change', stop)
    return () => {
      observer.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', stop)
      preference.removeEventListener('change', stop)
      stop()
    }
  }, [heroRef, titleRef])

  return <canvas ref={canvasRef} className="hero__venom" aria-hidden="true" />
}
