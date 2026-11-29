import { useEffect, useRef } from 'react'

// The diffuse particle field is based on the background in Originkit's Hero 20.
export default function SiteParticles({ siteRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const site = siteRef.current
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

    function draw() {
      const moving = elapsed > 0
      const sinX = Math.sin(elapsed * 0.0012)
      const cosX = Math.cos(elapsed * 0.0012)
      const sinY = Math.sin(elapsed * 0.0015)
      const cosY = Math.cos(elapsed * 0.0015)
      ctx.clearRect(0, 0, width, height)
      for (const [index, group] of particles.entries()) {
        ctx.fillStyle = colors[index]
        ctx.beginPath()
        for (const particle of group) {
          const px = moving ? particle.x + sinX * particle.cosX + cosX * particle.sinX : particle.x
          const py = moving ? particle.y + sinY * particle.cosY + cosY * particle.sinY : particle.y
          let push = 0
          let dx = 0
          let dy = 0
          if (pointer.active) {
            dx = px - pointer.x
            dy = py - pointer.y
            const distanceSquared = dx * dx + dy * dy
            if (distanceSquared < 10000) push = (1 - Math.sqrt(distanceSquared) / 100) * 0.48
          }
          ctx.rect(px + dx * push, py + dy * push, particle.size, particle.size)
        }
        ctx.fill()
      }
    }

    function resize() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (!width || !height) return

      // The dust is decorative. Bound its backing store independently of the viewport.
      const pixelBudget = width < 600 ? 180000 : 520000
      const scale = Math.min(window.devicePixelRatio || 1, Math.sqrt(pixelBudget / (width * height)))
      const pixelWidth = Math.max(1, Math.round(width * scale))
      const pixelHeight = Math.max(1, Math.round(height * scale))
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0)

      // A stable seed prevents flicker while the viewport changes.
      let seed = 20
      function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
      }

      particles = colors.map(() => [])
      const count = Math.min(width < 600 ? 1400 : 2700, Math.round(width * height / 125))
      const radiusX = Math.min(width * 0.49, 640)
      const radiusY = height * 0.55

      for (let i = 0; i < count; i++) {
        const angle = random() * Math.PI * 2
        const radius = Math.sqrt(-Math.log(Math.max(0.001, random()))) * 0.62
        const x = width / 2 + Math.cos(angle) * radius * radiusX
        const y = height * 0.63 + Math.sin(angle) * radius * radiusY
        const size = 0.45 + random() ** 2 * 1.05
        const color = Math.floor(random() * colors.length)
        const phaseX = y / 95 + color
        const phaseY = x / 120 + color
        particles[color].push({
          x, y, size,
          sinX: 19 * Math.sin(phaseX), cosX: 19 * Math.cos(phaseX),
          sinY: 12 * Math.sin(phaseY), cosY: 12 * Math.cos(phaseY),
        })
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
      } else if (!document.hidden) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }

    function move(event) {
      if (preference.matches || event.pointerType === 'touch') return
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
    }

    function leave() {
      pointer.active = false
    }

    const observer = new ResizeObserver(resize)
    resize()
    observer.observe(canvas)
    syncMotion()
    site.addEventListener('pointermove', move, { passive: true })
    site.addEventListener('pointerleave', leave)
    preference.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncMotion)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      site.removeEventListener('pointermove', move)
      site.removeEventListener('pointerleave', leave)
      preference.removeEventListener('change', syncMotion)
      document.removeEventListener('visibilitychange', syncMotion)
    }
  }, [siteRef])

  return <canvas ref={canvasRef} className="site-particles" aria-hidden="true" />
}
