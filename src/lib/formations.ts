/**
 * The shapes the particle stream takes. Each formation is a pure function of
 * the particle, the animation's progress (0 to 1) and time.
 */
import type { ProjectVisual } from '@/data/types'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface Seeds {
  count: number
  a: Float32Array
  b: Float32Array
  c: Float32Array
  d: Float32Array
}

export interface Scene {
  kind: ProjectVisual
  box: Box
  /** Precomputed per-particle layout, rebuilt on resize. */
  slots: Float32Array
}

export interface Dot {
  x: number
  y: number
  w: number
  h: number
  alpha: number
  /** Above 0.5, the particle is drawn at full strength, as something detected. */
  hot: number
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const mix = (from: number, to: number, t: number) => from + (to - from) * t
const smooth = (lo: number, hi: number, v: number) => {
  const t = clamp((v - lo) / (hi - lo))
  return t * t * (3 - 2 * t)
}

export function createSeeds(count: number): Seeds {
  // Small seeded generator, so the composition is the same on every visit.
  let state = 0x2f6e2b1
  const random = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const fill = () => Float32Array.from({ length: count }, random)
  return { count, a: fill(), b: fill(), c: fill(), d: fill() }
}

/* ---------- Waveform: a voice, scanned from left to right ---------- */

const amplitude = (u: number) => {
  const syllables = Math.abs(Math.sin(u * 15.7 + 0.4)) * 0.6 + Math.abs(Math.sin(u * 41.3)) * 0.4
  const phrase = 0.35 + 0.65 * Math.abs(Math.sin(u * 5.6 + 0.5))
  return 0.07 + syllables * phrase * Math.sin(Math.PI * clamp(u * 0.94 + 0.03))
}

/** The stretches of the voice that turn out to be synthetic. */
const isSynthetic = (u: number) => (u > 0.3 && u < 0.47) || (u > 0.64 && u < 0.86)

export function layoutWaveform(seeds: Seeds, box: Box): Float32Array {
  const columns = Math.round(clamp(box.w / 11, 30, 60))
  const heights = Array.from({ length: columns }, (_, c) => amplitude((c + 0.5) / columns))
  const total = heights.reduce((sum, h) => sum + h, 0)
  const slots = new Float32Array(seeds.count * 2)
  // Spread particles so each bar has the same density, whatever its height.
  let column = 0
  let before = 0
  for (let i = 0; i < seeds.count; i++) {
    const at = ((i + 0.5) / seeds.count) * total
    while (column < columns - 1 && at > before + heights[column]) before += heights[column++]
    slots[i * 2] = (column + 0.5) / columns
    slots[i * 2 + 1] = at - before - heights[column] / 2
  }
  return slots
}

/** Left edge of the scan window (0 to 1). It covers nothing at 0 or 1. */
export const SCAN_WIDTH = 0.16
export const scanStart = (progress: number) => mix(-SCAN_WIDTH, 1, clamp(progress * 1.12))

function waveform(i: number, scene: Scene, p: number, t: number, dot: Dot) {
  const { box, slots } = scene
  const u = slots[i * 2]
  const start = scanStart(p)
  const pulse = 1 + 0.07 * Math.sin(t * 2.2 + u * 30)
  const inWindow = u > start && u < start + SCAN_WIDTH
  dot.x = box.x + u * box.w
  dot.y = box.y + box.h / 2 + slots[i * 2 + 1] * box.h * 0.86 * pulse
  dot.w = clamp((box.w / 60) * 0.6, 3, 8)
  dot.h = 3
  dot.hot = isSynthetic(u) && u < start + SCAN_WIDTH ? 1 : 0
  dot.alpha = dot.hot || inWindow ? 1 : 0.5
}

/* ---------- Pipeline: packets, then rows, then a score, then a split ---------- */

function pipeline(i: number, s: Seeds, scene: Scene, p: number, t: number, dot: Dot) {
  const { box } = scene
  const reach = Math.max(0.55, Math.min(4, p * 4 + 0.35))
  const flow = (s.a[i] + t * (0.035 + s.b[i] * 0.02)) % 1
  const stage = flow * reach
  const lane = s.c[i] - 0.5
  const isTunnel = s.d[i] > 0.8

  const wobble = Math.sin(t * 1.3 + s.b[i] * 6.283) * 0.02
  const raw = lane * 0.86 + wobble
  const rows = box.h < 260 ? 7 : 11
  const row = ((Math.floor(s.c[i] * rows) + 0.5) / rows - 0.5) * 0.8
  const scored = row * 0.34
  const split = (isTunnel ? 0.3 : -0.26) + lane * (isTunnel ? 0.14 : 0.3)

  let y = mix(raw, row, smooth(0.85, 1.2, stage))
  y = mix(y, scored, smooth(1.85, 2.3, stage))
  y = mix(y, split, smooth(2.85, 3.4, stage))

  const scale = box.w < 480 ? 0.75 : 1
  dot.x = box.x + (stage / 4) * box.w
  dot.y = box.y + box.h / 2 + y * box.h
  dot.w = (4 + s.b[i] * 5) * scale
  dot.h = 3 * scale
  dot.hot = isTunnel && stage > 2.5 ? 1 : 0
  dot.alpha =
    smooth(0, 0.12, stage) * (1 - smooth(reach - 0.3, reach, stage)) * (dot.hot ? 1 : 0.4 + s.b[i] * 0.35)
}

export function place(
  i: number,
  seeds: Seeds,
  scene: Scene,
  progress: number,
  time: number,
  dot: Dot,
) {
  if (scene.kind === 'waveform') return waveform(i, scene, progress, time, dot)
  return pipeline(i, seeds, scene, progress, time, dot)
}
