import { GlobeIcon, MailIcon, PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { profile } from '@/data/profile'
import { COLUMNS, hopsTo, links, nextHop, route, SIZE } from '@/lib/network'
import { useReducedMotion } from '@/lib/use-reduced-motion'

/** The end of the first row, where the letters' traffic is heading. */
const GLOBE = COLUMNS - 1
const letters = [...profile.firstName.padEnd(COLUMNS), ...profile.lastName]

interface Point {
  x: number
  y: number
}
interface Packet {
  from: number
  to: number
  target: number
  /** How far along the current link, from 0 to 1. */
  along: number
  speed: number
}

/** The bends of the trace between two routers, as on a circuit board. */
function trace(a: DOMRect, b: DOMRect, origin: DOMRect): Point[] {
  const centre = (r: DOMRect) => ({ x: r.x - origin.x + r.width / 2, y: r.y - origin.y + r.height / 2 })
  const from = centre(a)
  const to = centre(b)
  if (Math.abs(from.x - to.x) < 2 || Math.abs(from.y - to.y) < 2) return [from, to]
  const down = Math.sign(to.y - from.y)
  const side = Math.sign(to.x - from.x) * a.width * 0.3
  const gap = Math.abs(to.y - from.y) - a.height
  const leave = from.y + down * (a.height / 2 + gap * 0.16)
  const arrive = to.y - down * (b.height / 2 + gap * 0.16)
  return [
    from,
    { x: from.x + side, y: from.y },
    { x: from.x + side, y: leave },
    { x: to.x - side, y: arrive },
    { x: to.x - side, y: to.y },
    to,
  ]
}

function pointAlong(points: Point[], along: number): Point {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y))
  let left = along * lengths.reduce((sum, l) => sum + l, 0)
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) {
      const t = left / (lengths[i] || 1)
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * t,
        y: points[i].y + (points[i + 1].y - points[i].y) * t,
      }
    }
    left -= lengths[i]
  }
  return points[points.length - 1]
}

/** An envelope sent by hand, or now and then by itself. */
interface Message extends Packet {
  start: number
  hops: number
  byHand: boolean
}

export type Outcome = { kind: 'delivered'; letter: string; hops: number } | { kind: 'lost'; letter: string }

const MESSAGE_SPEED = 2.1
/** Seconds between envelopes that send themselves. */
const MESSAGE_GAP = 5

interface View {
  off: ReadonlySet<number>
  focus: number | null
  moving: boolean
}

function startNetwork(
  canvas: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  tiles: (HTMLElement | null)[],
  view: { current: View },
  onOutcome: (outcome: Outcome) => void,
) {
  const context = canvas.getContext('2d')
  // Envelopes and the globe's burst are drawn over the letters.
  const above = overlay.getContext('2d')
  if (!context || !above) return { redraw: () => {}, send: () => {}, stop: () => {} }
  const style = getComputedStyle(document.documentElement)
  const chalk = style.getPropertyValue('--color-chalk').trim()
  const amber = style.getPropertyValue('--color-amber').trim()
  const night = style.getPropertyValue('--color-night').trim()
  const traces = new Map<number, Point[]>()
  const key = (a: number, b: number) => a * SIZE + b
  let packets: Packet[] = []
  const lights = new Float32Array(SIZE)
  let messages: Message[] = []
  /** Links an envelope has just crossed, and how brightly each still glows. */
  const glows = new Map<number, number>()
  const jolts = new Float32Array(SIZE)
  let burst = 0
  let untilNext = 1.2
  let size = 7

  const layout = () => {
    const origin = canvas.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(origin.width * ratio)
    canvas.height = Math.round(origin.height * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    overlay.width = canvas.width
    overlay.height = canvas.height
    above.setTransform(ratio, 0, 0, ratio, 0, 0)
    size = origin.width < 600 ? 5 : 8
    const boxes = tiles.map((tile) => tile!.getBoundingClientRect())
    for (const [a, b] of links) {
      const points = trace(boxes[a], boxes[b], origin)
      traces.set(key(a, b), points)
      traces.set(key(b, a), [...points].reverse())
    }
  }

  const spawn = () => {
    const { off } = view.current
    const hops = hopsTo(GLOBE, off)
    const online = hops.flatMap((h, n) => (h > 0 && h !== Infinity ? [n] : []))
    if (online.length === 0) return
    const letter = online[Math.floor(Math.random() * online.length)]
    // Most traffic heads out to the globe, and some comes back.
    const outward = Math.random() < 0.65
    const from = outward ? letter : GLOBE
    const target = outward ? GLOBE : letter
    const to = nextHop(from, outward ? hops : hopsTo(target, off), Math.random())
    if (to !== undefined) packets.push({ from, to, target, along: 0, speed: 1.5 + Math.random() })
  }

  const send = (byHand: boolean) => {
    const { off } = view.current
    // From the far end of the network, so it has the longest way to go.
    const order = Array.from({ length: COLUMNS }, (_, c) => [c + COLUMNS, c]).flat()
    const start = order.find((n) => n !== GLOBE && !off.has(n))
    if (start === undefined) return
    const to = nextHop(start, hopsTo(GLOBE, off), Math.random())
    if (to === undefined) {
      if (byHand) onOutcome({ kind: 'lost', letter: letters[start].toUpperCase() })
      return
    }
    untilNext = MESSAGE_GAP
    jolts[start] = 1
    messages.push({ from: start, to, target: GLOBE, along: 0, speed: MESSAGE_SPEED, start, hops: 0, byHand })
  }

  const envelope = (at: Point) => {
    const w = size * 4.8
    const h = w * 0.7
    const x = at.x - w / 2
    const y = at.y - h / 2
    above.globalAlpha = 1
    above.shadowColor = amber
    above.shadowBlur = size * 3
    above.fillStyle = amber
    above.strokeStyle = night
    above.lineWidth = size < 6 ? 1.5 : 2.5
    above.lineJoin = 'round'
    above.beginPath()
    above.roundRect(x, y, w, h, size * 0.35)
    above.fill()
    above.shadowBlur = 0
    above.stroke()
    above.beginPath()
    above.moveTo(x, y + h * 0.1)
    above.lineTo(at.x, y + h * 0.6)
    above.lineTo(x + w, y + h * 0.1)
    above.stroke()
  }

  const line = (points: Point[], alpha: number, width: number) => {
    context.globalAlpha = alpha
    context.lineWidth = width
    context.beginPath()
    points.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)))
    context.stroke()
  }

  const draw = () => {
    const { off, focus } = view.current
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = chalk
    context.lineJoin = 'round'
    for (const [a, b] of links) {
      const dead = off.has(a) || off.has(b)
      context.setLineDash(dead ? [2, 6] : [])
      line(traces.get(key(a, b))!, dead ? 0.25 : 0.42, 1.5)
    }
    context.setLineDash([])
    context.strokeStyle = context.fillStyle = amber
    if (focus !== null) {
      const path = route(focus, GLOBE, off)
      for (let i = 1; i < path.length; i++) line(traces.get(key(path[i - 1], path[i]))!, 1, size * 0.5)
    }
    context.globalAlpha = 1
    for (const p of packets) {
      const points = traces.get(key(p.from, p.to))!
      // A fading tail shows which way the packet is going.
      for (let i = 6; i >= 0; i--) {
        const at = pointAlong(points, Math.max(0, p.along - i * 0.035))
        const s = size * (1 - i * 0.1)
        context.globalAlpha = i === 0 ? 1 : 0.4 * (1 - i / 7)
        context.fillRect(at.x - s / 2, at.y - s / 2, s, s)
      }
    }

    context.shadowColor = amber
    context.shadowBlur = size * 2
    for (const [link, glow] of glows) line(traces.get(link)!, glow, size * 0.6)
    for (const m of messages) {
      const points = traces.get(key(m.from, m.to))!
      const done = Array.from({ length: 13 }, (_, i) => pointAlong(points, (m.along * i) / 12))
      line(done, 1, size * 0.6)
    }
    context.shadowBlur = 0

    above.clearRect(0, 0, overlay.width, overlay.height)
    if (burst > 0) {
      const globe = traces.get(key(GLOBE, GLOBE + COLUMNS))![0]
      above.strokeStyle = amber
      for (const late of [0, 0.25]) {
        const t = 1 - burst - late
        if (t <= 0) continue
        above.globalAlpha = Math.max(0, 1 - t * 1.3)
        above.lineWidth = size * 0.5
        above.beginPath()
        above.arc(globe.x, globe.y, size * (3 + t * 13), 0, Math.PI * 2)
        above.stroke()
      }
    }
    for (const m of messages) envelope(pointAlong(traces.get(key(m.from, m.to))!, m.along))

    tiles.forEach((tile, n) => {
      tile?.style.setProperty('--light', String(lights[n]))
      tile?.style.setProperty('--jolt', String(jolts[n]))
    })
  }

  const lose = (m: Message) => {
    if (m.byHand) onOutcome({ kind: 'lost', letter: letters[m.start].toUpperCase() })
    return false
  }

  const step = (seconds: number) => {
    const { off } = view.current
    if (packets.length < 22 && Math.random() < seconds * 14) spawn()
    for (let n = 0; n < SIZE; n++) {
      lights[n] = Math.max(0, lights[n] - seconds * 4)
      jolts[n] = Math.max(0, jolts[n] - seconds * 2.6)
    }
    for (const [link, glow] of glows) {
      if (glow <= seconds * 0.7) glows.delete(link)
      else glows.set(link, glow - seconds * 0.7)
    }
    burst = Math.max(0, burst - seconds * 1.1)
    untilNext -= seconds
    if (untilNext <= 0 && messages.length === 0) {
      untilNext = MESSAGE_GAP
      send(false)
    }
    messages = messages.filter((m) => {
      if (off.has(m.to)) {
        // The way ahead has just gone, so turn back and try another.
        if (off.has(m.from)) return lose(m)
        Object.assign(m, { from: m.to, to: m.from, along: 1 - m.along })
      }
      m.along += m.speed * seconds
      if (m.along < 1) return true
      m.hops++
      glows.set(key(m.from, m.to), 1)
      jolts[m.to] = 1
      if (m.to === GLOBE) {
        burst = 1
        if (m.byHand) onOutcome({ kind: 'delivered', letter: letters[m.start].toUpperCase(), hops: m.hops })
        return false
      }
      const next = nextHop(m.to, hopsTo(GLOBE, off), Math.random())
      if (next === undefined) return lose(m)
      Object.assign(m, { from: m.to, to: next, along: 0 })
      return true
    })
    packets = packets.filter((p) => {
      // Anything on a link to a router that was just switched off is lost.
      if (off.has(p.to) || off.has(p.from)) return false
      p.along += p.speed * seconds
      if (p.along < 1) return true
      lights[p.to] = 1
      if (p.to === p.target) return false
      const next = nextHop(p.to, hopsTo(p.target, off), Math.random())
      if (next === undefined) return false
      Object.assign(p, { from: p.to, to: next, along: 0 })
      return true
    })
  }

  let last = 0
  let request = 0
  const frame = (now: number) => {
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    if (view.current.moving) {
      step(seconds)
      draw()
    }
    request = requestAnimationFrame(frame)
  }

  const resized = new ResizeObserver(() => {
    layout()
    draw()
  })
  layout()
  resized.observe(canvas)
  request = requestAnimationFrame(frame)
  return {
    redraw: draw,
    send: () => send(true),
    stop: () => {
      cancelAnimationFrame(request)
      resized.disconnect()
    },
  }
}

/** The name as a working network. Each letter is a router that can be switched off. */
export function NameNetwork() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const overlay = useRef<HTMLCanvasElement>(null)
  const tiles = useRef<(HTMLElement | null)[]>([])
  const network = useRef<ReturnType<typeof startNetwork> | null>(null)
  const [off, setOff] = useState<ReadonlySet<number>>(new Set())
  const [focus, setFocus] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const still = useReducedMotion()
  const view = useRef<View>({ off, focus, moving: false })

  useEffect(() => {
    view.current = { off, focus, moving: !paused && !still }
    network.current?.redraw()
  }, [off, focus, paused, still])

  useEffect(() => {
    if (!canvas.current || !overlay.current) return
    // A copy, as React empties the original when leaving the page.
    network.current = startNetwork(canvas.current, overlay.current, [...tiles.current], view, setOutcome)
    return () => network.current?.stop()
  }, [])

  const hops = hopsTo(GLOBE, off)
  const isLetter = (n: number) => letters[n].trim() !== ''
  const cutOff = hops.filter((h, n) => isLetter(n) && !off.has(n) && h === Infinity).length

  const toggle = (n: number) => {
    const next = new Set(off)
    if (!next.delete(n)) next.add(n)
    setOff(next)
    setOutcome(null)
  }

  const sendMessage = () => {
    setOutcome(null)
    setPaused(false)
    network.current?.send()
  }

  let status = 'Each letter is a router sending traffic to the globe. Switch one off and the traffic finds another way.'
  if (cutOff > 0) {
    status = `${off.size} switched off. ${cutOff} ${cutOff === 1 ? 'letter has' : 'letters have'} no way through to the globe.`
  } else if (off.size > 0) {
    status = `${off.size} switched off. Traffic is going around ${off.size === 1 ? 'it' : 'them'}.`
  }

  if (outcome?.kind === 'delivered') {
    status = `Your message went from ${outcome.letter} to the globe in ${outcome.hops} ${outcome.hops === 1 ? 'hop' : 'hops'}.`
  } else if (outcome?.kind === 'lost') {
    status = `Your message from ${outcome.letter} couldn't get through. Switch a letter back on to open a way.`
  }

  const box = '[scale:calc(1+var(--jolt,0)*0.07)] relative flex aspect-[3/4] items-center justify-center rounded-[14%] border sm:aspect-square'

  return (
    <div>
      <h1 className="sr-only">
        {profile.firstName} {profile.lastName}
      </h1>
      <div className="@container relative">
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
        <div
          role="group"
          aria-label="Network of letters"
          className="relative grid grid-cols-9 gap-x-[1.9cqw] gap-y-[6cqw] text-[8cqw] leading-none"
        >
          {letters.map((letter, n) =>
            isLetter(n) ? (
              <button
                key={n}
                ref={(el) => {
                  tiles.current[n] = el
                }}
                type="button"
                aria-pressed={!off.has(n)}
                aria-label={`Router ${letter.toUpperCase()}, ${n < COLUMNS ? 'first' : 'last'} name, letter ${(n % COLUMNS) + 1}`}
                onClick={() => toggle(n)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setFocus(n)}
                onPointerLeave={() => setFocus(null)}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && setFocus(n)}
                onBlur={() => setFocus(null)}
                className={`${box} display cursor-pointer uppercase transition-colors duration-150 ${
                  off.has(n)
                    ? 'border-dashed border-line bg-night text-line'
                    : hops[n] === Infinity
                      ? 'border-line bg-raised text-soft'
                      : 'border-chalk bg-chalk text-night'
                }`}
              >
                <span className="translate-y-[0.07em]">{letter}</span>
                {/* Like the light on a network port: it blinks when a packet arrives. */}
                <span
                  aria-hidden
                  className="absolute top-[6%] right-[6%] aspect-square w-[9%] rounded-full bg-night opacity-(--light,0)"
                />
              </button>
            ) : (
              <div
                key={n}
                ref={(el) => {
                  tiles.current[n] = el
                }}
                className={`${box} border-chalk bg-night`}
              >
                <GlobeIcon aria-hidden strokeWidth={1.5} className="size-[62%]" />
              </div>
            ),
          )}
        </div>
        <canvas ref={overlay} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      </div>
      <div data-needs-js className="mt-5 flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2 sm:gap-x-4">
        {!still && (
          <Button
            variant="outline"
            size="icon"
            aria-label={paused ? 'Play the traffic' : 'Pause the traffic'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <PlayIcon aria-hidden /> : <PauseIcon aria-hidden />}
          </Button>
        )}
        <p role="status" className="min-w-[60%] flex-1 text-sm md:min-w-0 text-soft sm:text-base">
          {status}
        </p>
        {off.size > 0 && (
          <Button
            variant="outline"
            onClick={() => {
              setOff(new Set())
              setOutcome(null)
            }}
          >
            Switch all on
          </Button>
        )}
        {!still && (
          <Button onClick={sendMessage}>
            <MailIcon aria-hidden />
            Send a message
          </Button>
        )}
      </div>
    </div>
  )
}
