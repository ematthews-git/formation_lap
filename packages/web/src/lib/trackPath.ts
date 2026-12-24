/** First point of an SVG path (its leading `M x y`) — the start/finish line. */
export function pathStartPoint(d: string): [number, number] {
  const m = /M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(d)
  return m ? [parseFloat(m[1]), parseFloat(m[2])] : [0, 0]
}

type Point = [number, number]

function outlinePoints(d: string): Point[] {
  return [...d.matchAll(/[ML]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/g)].map((m) => [
    parseFloat(m[1]),
    parseFloat(m[2]),
  ])
}

const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1])

/** The point `by` units from `from` toward `to`. */
function toward(from: Point, to: Point, by: number): Point {
  const t = by / (distance(from, to) || 1)
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
}

/** How far either side of a vertex its corner is rounded, in viewBox units. */
const CORNER = 9

/**
 * An outline with its corners rounded, for drawing large. The stored path is a
 * simplified polyline whose facets show at size, so each vertex becomes a curve between
 * points on its two edges; the curve stays inside the corner, so straights stay straight.
 */
export function smoothOutline(d: string): string {
  const pts = outlinePoints(d)
  const parts = [`M${pts[0].join(' ')}`]
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1]
    const here = pts[i]
    const next = pts[(i + 1) % pts.length]
    const a = toward(here, prev, Math.min(CORNER, distance(prev, here) / 2))
    const b = toward(here, next, Math.min(CORNER, distance(here, next) / 2))
    const [ax, ay, bx, by] = [...a, ...b].map((v) => v.toFixed(2))
    parts.push(`L${ax} ${ay}Q${here[0]} ${here[1]} ${bx} ${by}`)
  }
  return `${parts.join('')}Z`
}
