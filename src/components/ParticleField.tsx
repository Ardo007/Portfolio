import { memo, useRef } from 'react'
import { useLocation } from 'react-router'
import {
  type Box,
  createSeeds,
  type Dot,
  layoutNoise,
  layoutWaveform,
  place,
  SCAN_WIDTH,
  type Scene,
  type SceneKind,
  scanStart,
} from '@/lib/formations'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { sceneProgress } from '@/lib/scene-progress'

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const newDot = (): Dot => ({ x: 0, y: 0, w: 0, h: 0, alpha: 0, hot: 0 })

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return { x: r.x, y: r.y, w: r.width, h: r.height }
}

function measure(scene: Scene) {
  scene.box = boxOf(scene.stage)
  scene.nodeBoxes = scene.nodes.map(boxOf)
}

function findScenes(): Scene[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'), (section) => ({
    kind: section.dataset.scene as SceneKind,
    id: section.id,
    section,
    stage: section.querySelector<HTMLElement>('[data-stage]') ?? section,
    nodes: Array.from(section.querySelectorAll<HTMLElement>('[data-node]')),
    box: { x: 0, y: 0, w: 0, h: 0 },
    nodeBoxes: [],
    slots: new Float32Array(0),
  }))
}

/**
 * When a section starts and finishes pulling in the particles. Awards is short,
 * so Contact waits until the awards have been read.
 */
function arrivalRange(kind: SceneKind) {
  if (kind === 'frames') return { start: 'top 92%', end: 'top 35%' }
  if (kind === 'line') return { start: 'top 72%', end: 'top 32%' }
  if (kind === 'links') return { start: 'top 50%', end: 'top 5%' }
  return { start: 'top 92%', end: 'top 22%' }
}

function start(canvas: HTMLCanvasElement, still: boolean) {
  const context = canvas.getContext('2d')
  const scenes = findScenes()
  if (!context || scenes.length === 0) return

  const style = getComputedStyle(document.documentElement)
  const colour = (name: string) => style.getPropertyValue(name).trim()
  const paper = colour('--color-paper')
  const signal = colour('--color-signal')

  let width = 0
  let height = 0
  let small = false
  let seeds = createSeeds(0)
  const from = newDot()
  const to = newDot()

  const layout = () => {
    width = window.innerWidth
    height = window.innerHeight
    small = width < 1024
    const count = width < 768 ? 520 : small ? 800 : 1300
    if (count !== seeds.count) seeds = createSeeds(count)
    const ratio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)

    for (const scene of scenes) {
      measure(scene)
      if (scene.kind === 'waveform') scene.slots = layoutWaveform(seeds, scene.box)
      if (scene.kind === 'noise') {
        const avoid = Array.from(scene.section.querySelectorAll('[data-avoid]'), boxOf)
        scene.slots = layoutNoise(seeds, scene.box, avoid, 70)
      }
    }
  }

  const paint = (dot: Dot, alpha: number) => {
    if (alpha < 0.02 || dot.y < -10 || dot.y > height + 10) return
    context.globalAlpha = alpha
    context.fillStyle = dot.hot > 0.5 ? signal : paper
    context.fillRect(dot.x - dot.w / 2, dot.y - dot.h / 2, dot.w, dot.h)
  }

  const drawScanWindow = (scene: Scene, progress: number, strength: number) => {
    const left = scanStart(progress)
    if (scene.kind !== 'waveform' || strength <= 0 || left <= -SCAN_WIDTH || left >= 1) return
    const { box } = scene
    const x0 = box.x + clamp01(left) * box.w
    const x1 = box.x + clamp01(left + SCAN_WIDTH) * box.w
    if (x1 - x0 < 8) return
    context.globalAlpha = strength
    context.strokeStyle = paper
    context.lineWidth = 1.5
    context.strokeRect(x0, box.y + 2, x1 - x0, box.h - 4)
  }

  const progressOf = (scene: Scene) => sceneProgress.get(scene.id) ?? 0

  /* Reduced motion: each section keeps one finished, unmoving picture. */
  if (still) {
    const drawStill = () => {
      context.clearRect(0, 0, width, height)
      for (const scene of scenes) {
        measure(scene)
        if (scene.box.y > height || scene.box.y + scene.box.h < 0) continue
        for (let i = 0; i < seeds.count; i++) {
          place(i, seeds, scene, 1, 0, from)
          paint(from, from.alpha)
        }
      }
    }
    const onResize = () => {
      layout()
      drawStill()
    }
    onResize()
    let active = true
    void document.fonts.ready.then(() => active && onResize())
    window.addEventListener('scroll', drawStill, { passive: true })
    window.addEventListener('resize', onResize)
    ScrollTrigger.addEventListener('refresh', onResize)
    return () => {
      active = false
      context.clearRect(0, 0, width, height)
      window.removeEventListener('scroll', drawStill)
      window.removeEventListener('resize', onResize)
      ScrollTrigger.removeEventListener('refresh', onResize)
    }
  }

  /* Each section after the first pulls the stream into its own shape as it enters. */
  const arrivals: number[] = scenes.map((_, i) => (i === 0 ? 1 : 0))
  scenes.forEach((scene, i) => {
    if (i === 0) return
    const update = (self: ScrollTrigger) => {
      arrivals[i] = self.progress
    }
    ScrollTrigger.create({
      trigger: scene.section,
      ...arrivalRange(scene.kind),
      onUpdate: update,
      onRefresh: update,
    })
  })

  let position = -1
  const shown = new Map<string, number>()

  const frame = (time: number, delta: number) => {
    // Ease towards the scroll position, which smooths out coarse wheel steps.
    const ease = 1 - Math.exp(-delta / 90)
    const target = arrivals.reduce((sum, v) => sum + v, 0) - 1
    position = position < 0 ? target : position + (target - position) * ease
    if (Math.abs(target - position) < 0.0005) position = target

    const index = Math.min(scenes.length - 1, Math.floor(position))
    const blend = position - index
    const a = scenes[index]
    const b = blend > 0 ? scenes[index + 1] : undefined

    const eased = (scene: Scene) => {
      const goal = progressOf(scene)
      const last = shown.get(scene.id) ?? goal
      const next = last + (goal - last) * ease
      shown.set(scene.id, next)
      return next
    }

    measure(a)
    const progressA = eased(a)
    let progressB = 0
    if (b) {
      measure(b)
      progressB = eased(b)
    }

    context.clearRect(0, 0, width, height)
    // In transit the stream may cross text, so it fades back while it moves.
    const dimming = small ? 0.9 : 0.75

    for (let i = 0; i < seeds.count; i++) {
      place(i, seeds, a, progressA, time, from)
      if (!b) {
        paint(from, from.alpha)
        continue
      }
      place(i, seeds, b, progressB, time, to)
      const raw = clamp01(blend * 1.4 - seeds.d[i] * 0.4)
      const k = raw * raw * (3 - 2 * raw)
      const inTransit = 4 * k * (1 - k)
      from.x += (to.x - from.x) * k
      from.y += (to.y - from.y) * k
      from.w += (to.w - from.w) * k
      from.h += (to.h - from.h) * k
      from.hot += (to.hot - from.hot) * k
      paint(from, (from.alpha + (to.alpha - from.alpha) * k) * (1 - dimming * inTransit))
    }

    drawScanWindow(a, progressA, 1 - blend * 3)
    if (b) drawScanWindow(b, progressB, blend * 3 - 2)
  }

  layout()
  let active = true
  void document.fonts.ready.then(() => active && layout())
  ScrollTrigger.addEventListener('refresh', layout)
  window.addEventListener('resize', layout)
  gsap.ticker.add(frame)
  return () => {
    active = false
    context.clearRect(0, 0, width, height)
    gsap.ticker.remove(frame)
    window.removeEventListener('resize', layout)
    ScrollTrigger.removeEventListener('refresh', layout)
  }
}

/**
 * The single canvas behind the whole page's motion. It never re-renders: every
 * per-frame value lives in plain variables, not in React state.
 */
export const ParticleField = memo(function ParticleField() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { pathname } = useLocation()

  // Starts afresh on each page. Leaving a page removes its triggers and listeners.
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add(
      { still: '(prefers-reduced-motion: reduce)', moving: '(prefers-reduced-motion: no-preference)' },
      ({ conditions }) => {
        if (canvas.current) return start(canvas.current, Boolean(conditions?.still))
      },
    )
    return () => media.revert()
  }, { dependencies: [pathname], revertOnUpdate: true })

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-10 size-full print:hidden"
    />
  )
})
