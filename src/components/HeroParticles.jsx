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
    let previous = 0
    let elapsed = 0
    let visible = false

    function draw() {
      ctx.clearRect(0, 0, width, height)
      for (const [index, group] of particles.entries()) {
        ctx.fillStyle = colors[index]
        ctx.beginPath()
        for (const { x, y, size } of group) {
          const driftX = elapsed ? Math.sin(elapsed * 0.0012 + y / 95 + index) * 19 : 0
          const driftY = elapsed ? Math.sin(elapsed * 0.0015 + x / 120 + index) * 12 : 0
          const px = x + driftX
          const py = y + driftY
          const dx = px - pointer.x
          const dy = py - pointer.y
          const push = pointer.active ? Math.max(0, 1 - Math.hypot(dx, dy) / 100) * 0.48 : 0
          ctx.rect(px + dx * push, py + dy * push, size, size)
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
      const count = Math.min(3600, Math.round(width * height / 125))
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

    function tick(now) {
      if (now - previous >= 38) {
        elapsed += Math.min(50, now - previous)
        previous = now
        draw()
      }
      frame = requestAnimationFrame(tick)
    }

    function syncMotion() {
      cancelAnimationFrame(frame)
      frame = 0
      if (preference.matches) {
        elapsed = 0
        pointer.active = false
        draw()
      } else if (visible && !document.hidden) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    function move(event) {
      if (preference.matches || event.pointerType === 'touch') return
      const box = canvas.getBoundingClientRect()
      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
      pointer.active = true
    }

    function leave() {
      pointer.active = false
    }

    const observer = new ResizeObserver(resize)
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncMotion()
    })
    resize()
    observer.observe(canvas)
    intersection.observe(hero)
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', leave)
    preference.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      intersection.disconnect()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', leave)
      preference.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [heroRef])

  return <canvas ref={canvasRef} className="hero__particles" aria-hidden="true" />
}
