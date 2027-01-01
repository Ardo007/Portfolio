/**
 * The network behind the name: a 9 by 2 grid of routers joined to their
 * neighbours. Routers are numbered left to right, then top to bottom.
 */
export const COLUMNS = 9
export const SIZE = COLUMNS * 2

export const links: [number, number][] = []
for (let c = 0; c < COLUMNS; c++) {
  links.push([c, c + COLUMNS])
  if (c === COLUMNS - 1) continue
  links.push([c, c + 1], [c + COLUMNS, c + COLUMNS + 1])
  // Cross-links lean one way, then the other.
  links.push(c % 2 ? [c + COLUMNS, c + 1] : [c, c + COLUMNS + 1])
}

const neighbours = Array.from({ length: SIZE }, (_, n) =>
  links.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : [])),
)

/** Hops from every router to `target`, skipping any that are off. */
export function hopsTo(target: number, off: ReadonlySet<number>): number[] {
  const hops = Array<number>(SIZE).fill(Infinity)
  if (off.has(target)) return hops
  hops[target] = 0
  const queue = [target]
  for (const at of queue) {
    for (const next of neighbours[at]) {
      if (off.has(next) || hops[next] !== Infinity) continue
      hops[next] = hops[at] + 1
      queue.push(next)
    }
  }
  return hops
}

/** The next router on a shortest path, or undefined if there is no way through. */
export function nextHop(from: number, hops: number[], pick = 0): number | undefined {
  const best = neighbours[from].filter((n) => hops[n] < hops[from])
  return best[Math.floor(pick * best.length)]
}

/** The whole shortest path, including both ends. */
export function route(from: number, target: number, off: ReadonlySet<number>): number[] {
  const hops = hopsTo(target, off)
  if (hops[from] === Infinity) return []
  const path = [from]
  while (path[path.length - 1] !== target) path.push(nextHop(path[path.length - 1], hops)!)
  return path
}
