import { useEffect, useRef } from 'react'

const interactive = 'a, button, .btn, .service-card, .tech-item, .contact-card'

export default function MouseFollower() {
  const followerRef = useRef(null)
  const glowRef = useRef(null)
  const trailRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    const follower = followerRef.current
    const glow = glowRef.current
    const trail = trailRef.current
    const dot = dotRef.current
    const root = document.documentElement
    const preference = window.matchMedia('(min-width: 769px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)')
    let x = 0
    let y = 0
    let trailX = 0
    let trailY = 0
    let visible = false
    let frame = 0

    function draw() {
      frame = 0
      const position = `${x}px ${y}px`
      glow.style.translate = position
      dot.style.translate = position
      trailX += (x - trailX) * 0.15
      trailY += (y - trailY) * 0.15
      const moving = Math.abs(x - trailX) + Math.abs(y - trailY) > 0.25
      trail.style.translate = moving ? `${trailX}px ${trailY}px` : position
      if (moving) frame = requestAnimationFrame(draw)
    }

    function move(event) {
      if (!preference.matches || event.pointerType !== 'mouse') return
      x = event.clientX
      y = event.clientY
      if (!visible) {
        trailX = x
        trailY = y
        visible = true
        root.classList.add('custom-cursor-active')
        follower.hidden = false
      }
      follower.classList.toggle('mouse-follower--hover', Boolean(event.target.closest?.(interactive)))
      if (!frame) frame = requestAnimationFrame(draw)
    }

    function press() {
      if (visible) follower.classList.add('mouse-follower--pressed')
    }

    function release() {
      follower.classList.remove('mouse-follower--pressed')
    }

    function hide() {
      cancelAnimationFrame(frame)
      frame = 0
      visible = false
      follower.hidden = true
      release()
      root.classList.remove('custom-cursor-active')
    }

    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerdown', press, { passive: true })
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    root.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)
    preference.addEventListener('change', hide)
    return () => {
      hide()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      root.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      preference.removeEventListener('change', hide)
    }
  }, [])

  return (
    <div ref={followerRef} className="mouse-follower" aria-hidden="true" hidden>
      <div ref={glowRef} className="mouse-follower__glow" />
      <div ref={trailRef} className="mouse-follower__trail" />
      <div ref={dotRef} className="mouse-follower__dot" />
    </div>
  )
}
