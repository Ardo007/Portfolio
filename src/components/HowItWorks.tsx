import { PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Project, ProjectVisual } from '@/data/types'
import {
  createSeeds,
  type Dot,
  layoutWaveform,
  place,
  SCAN_WIDTH,
  type Scene,
  scanStart,
} from '@/lib/formations'
import { useReducedMotion } from '@/lib/use-reduced-motion'

const SECONDS_PER_STEP = 3
/** How long the finished picture stays up before the animation starts again. */
const HOLD_SECONDS = 2.5

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

interface Clock {
  /** Seconds since the animation last started. */
  time: number
  moving: boolean
}

function startVisual(
  canvas: HTMLCanvasElement,
  kind: ProjectVisual,
  count: number,
  clock: Clock,
  onStep: (index: number) => void,
) {
  const context = canvas.getContext('2d')
  if (!context) return
  const style = getComputedStyle(document.documentElement)
  const chalk = style.getPropertyValue('--color-chalk').trim()
  const amber = style.getPropertyValue('--color-amber').trim()
  const scene: Scene = { kind, box: { x: 0, y: 0, w: 0, h: 0 }, slots: new Float32Array(0) }
  const dot: Dot = { x: 0, y: 0, w: 0, h: 0, alpha: 0, hot: 0 }
  let seeds = createSeeds(0)
  let drift = 0
  let shown = 0

  const layout = () => {
    const { width, height } = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    const inset = kind === 'waveform' ? 20 : 0
    scene.box = { x: inset, y: 12, w: width - inset * 2, h: height - 24 }
    seeds = createSeeds(width < 640 ? 520 : 1100)
    if (kind === 'waveform') scene.slots = layoutWaveform(seeds, scene.box)
  }

  const draw = () => {
    const { box } = scene
    context.clearRect(0, 0, box.w + box.x * 2, box.h + 24)
    context.strokeStyle = chalk
    for (let i = 0; i < seeds.count; i++) {
      place(i, seeds, scene, shown, drift, dot)
      const found = dot.hot > 0.5
      context.fillStyle = found ? amber : chalk
      context.globalAlpha = found ? dot.alpha : dot.alpha * 0.55
      context.fillRect(dot.x - dot.w / 2, dot.y - dot.h / 2, dot.w, dot.h)
    }
    const left = scanStart(shown)
    if (kind !== 'waveform' || left <= -SCAN_WIDTH || left >= 1) return
    const x0 = box.x + clamp01(left) * box.w
    const x1 = box.x + clamp01(left + SCAN_WIDTH) * box.w
    context.globalAlpha = 1
    context.lineWidth = 2
    if (x1 - x0 > 8) context.strokeRect(x0, box.y, x1 - x0, box.h)
  }

  const length = count * SECONDS_PER_STEP
  let last = 0
  let request = 0
  const frame = (now: number) => {
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    if (clock.moving) {
      drift += seconds
      clock.time = (clock.time + seconds) % (length + HOLD_SECONDS)
    }
    const progress = clamp01(clock.time / length)
    // Follows with a short lag, so restarting or jumping to a step is a sweep.
    shown += (progress - shown) * (1 - Math.exp(-seconds / 0.12))
    onStep(Math.min(count - 1, Math.floor(progress * count)))
    draw()
    request = requestAnimationFrame(frame)
  }

  const resized = new ResizeObserver(() => {
    layout()
    draw()
  })
  layout()
  resized.observe(canvas)
  request = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(request)
    resized.disconnect()
  }
}

/** The project's animation, playing by itself, with its steps underneath. */
export function HowItWorks({ project }: { project: Project }) {
  const { visual, steps } = project
  const canvas = useRef<HTMLCanvasElement>(null)
  const clock = useRef<Clock>({ time: 0, moving: false })
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const still = useReducedMotion()
  const end = steps.length * SECONDS_PER_STEP

  useEffect(() => {
    clock.current.moving = !paused && !still
    // Without motion, show the finished picture.
    if (still) clock.current.time = end
  }, [paused, still, end])

  useEffect(() => {
    if (!canvas.current || !visual) return
    return startVisual(canvas.current, visual, steps.length, clock.current, setStep)
  }, [visual, steps.length])

  const columns = steps.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'
  const last = step === steps.length - 1

  return (
    <section aria-labelledby="how-title" className="panel overflow-hidden">
      <div className="flex items-center justify-between px-gutter py-3">
        <h2 id="how-title" className="display text-heading">
          How it works
        </h2>
        <div data-needs-js className="flex items-center gap-2">
          {visual === 'waveform' && (
            // The three verdicts are the ones the app itself shows.
            <p aria-hidden className="whitespace-nowrap text-soft">
              <span className="max-sm:hidden">Result: </span>
              <span className="font-semibold text-amber">
                {['Sounds real', 'Not sure yet', 'Likely synthetic'][step]}
              </span>
            </p>
          )}
          {visual && !still && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={paused ? 'Play the animation' : 'Pause the animation'}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
            </Button>
          )}
        </div>
      </div>

      {visual && (
        <div data-needs-js aria-hidden className="relative h-52 md:h-64">
          <canvas ref={canvas} className="absolute inset-0 size-full" />
          {visual === 'pipeline' && (
            <>
              <div className="absolute inset-0 grid grid-cols-4">
                {steps.map((s) => (
                  <span key={s.title} className="border-l border-border first:border-l-0" />
                ))}
              </div>
              <div
                className={`absolute inset-y-3 right-3 flex flex-col justify-between text-right text-sm font-semibold transition-opacity duration-300 ${last ? '' : 'opacity-0'}`}
              >
                <span className="text-soft">Benign</span>
                <span className="text-amber">Tunnel</span>
              </div>
            </>
          )}
        </div>
      )}

      <ol className={`grid ${columns}`}>
        {steps.map((s, i) => {
          const current = visual !== undefined && !still && i === step
          return (
            <li
              key={s.title}
              className={`relative px-gutter py-4 md:px-5 md:py-5 md:first:pl-gutter ${current ? 'bg-amber text-night' : ''}`}
            >
              <h3 className="text-lg font-bold">
                {visual ? (
                  <button
                    type="button"
                    aria-current={current ? 'step' : undefined}
                    onClick={() => {
                      clock.current.time = (i + 0.02) * SECONDS_PER_STEP
                    }}
                    className="cursor-pointer text-left after:absolute after:inset-0"
                  >
                    {s.title}
                  </button>
                ) : (
                  s.title
                )}
              </h3>
              <p className={`mt-1.5 leading-normal ${current ? '' : 'text-soft'}`}>{s.body}</p>
            </li>
          )
        })}
      </ol>
      {project.note && (
        <p className="px-gutter py-4 font-semibold">{project.note}</p>
      )}
    </section>
  )
}
