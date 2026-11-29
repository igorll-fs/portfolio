import { useEffect, useRef } from 'react'

// The diffuse particle field is based on the background in Originkit's Hero 20.
export default function HeroParticles({ heroRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const hero = heroRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = ['rgba(234, 220, 184, 0.35)', 'rgba(187, 169, 215, 0.38)', 'rgba(214, 201, 179, 0.62)']
    const pointer = { x: 0, y: 0, active: false }
    let width = 0
    let height = 0
    let particles = []
    let frame = 0

    function draw() {
      ctx.clearRect(0, 0, width, height)
      for (const [index, group] of particles.entries()) {
        ctx.fillStyle = colors[index]
        ctx.beginPath()
        for (const { x, y, size } of group) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          const distance = Math.hypot(dx, dy)
          const push = pointer.active ? Math.max(0, 1 - distance / 100) * 0.48 : 0
          ctx.rect(x + dx * push, y + dy * push, size, size)
        }
        ctx.fill()
      }
    }

    function resize() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (!width || !height) return

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)

      // A stable seed prevents flicker while the viewport changes.
      let seed = 20
      function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
      }

      particles = colors.map(() => [])
      const count = Math.min(4400, Math.round(width * height / 125))
      const radiusX = Math.min(width * 0.49, 640)
      const radiusY = height * 0.55

      for (let i = 0; i < count; i++) {
        const angle = random() * Math.PI * 2
        const radius = Math.sqrt(-Math.log(Math.max(0.001, random()))) * 0.62
        const x = width / 2 + Math.cos(angle) * radius * radiusX
        const y = height * 0.63 + Math.sin(angle) * radius * radiusY
        const size = 0.45 + random() ** 2 * 1.05
        const color = Math.floor(random() * colors.length)
        particles[color].push({ x, y, size })
      }
      draw()
    }

    function queueDraw() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        draw()
      })
    }

    function move(event) {
      if (preference.matches || event.pointerType === 'touch') return
      const box = canvas.getBoundingClientRect()
      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
      pointer.active = true
      queueDraw()
    }

    function reset() {
      pointer.active = false
      queueDraw()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', reset)
    preference.addEventListener('change', reset)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', reset)
      preference.removeEventListener('change', reset)
    }
  }, [heroRef])

  return <canvas ref={canvasRef} className="hero__particles" aria-hidden="true" />
}
