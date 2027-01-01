import { memo, useEffect, useRef } from 'react'
import { createSeeds } from '@/lib/formations'
import { useReducedMotion } from '@/lib/use-reduced-motion'

/** Slowly drifting square stars behind every page. */
export const Starfield = memo(function Starfield() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const el = canvas.current
    const context = el?.getContext('2d')
    if (!el || !context) return
    const style = getComputedStyle(document.documentElement)
    const chalk = style.getPropertyValue('--color-chalk').trim()
    const amber = style.getPropertyValue('--color-amber').trim()
    let width = 0
    let height = 0
    let stars = createSeeds(0)

    const draw = (time: number) => {
      context.clearRect(0, 0, width, height)
      for (let i = 0; i < stars.count; i++) {
        const phase = stars.c[i] * 6.283
        const x = stars.a[i] * width + Math.sin(time * 0.35 + phase) * 12
        // Nearer, larger stars move a little more as the page scrolls.
        const depth = stars.d[i] * stars.d[i]
        const drift = stars.b[i] * (height + 40) + Math.cos(time * 0.28 + phase * 1.7) * 12 - scrollY * depth * 0.12
        const y = (((drift % (height + 40)) + height + 40) % (height + 40)) - 20
        const size = 1.5 + depth * 3.5
        // The few largest stars are amber.
        context.fillStyle = stars.d[i] > 0.965 ? amber : chalk
        context.globalAlpha = 0.25 + stars.c[i] * 0.6
        context.fillRect(x, y, size, size)
      }
    }
    const layout = () => {
      width = window.innerWidth
      height = window.innerHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(width * ratio)
      el.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      stars = createSeeds(Math.round(Math.min(1300, (width * height) / 1100)))
      draw(0)
    }

    let request = 0
    const frame = (now: number) => {
      draw(now / 1000)
      request = requestAnimationFrame(frame)
    }
    layout()
    window.addEventListener('resize', layout)
    if (!still) request = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(request)
      window.removeEventListener('resize', layout)
    }
  }, [still])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 size-full print:hidden"
    />
  )
})
