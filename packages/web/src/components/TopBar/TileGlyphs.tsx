import { useId } from 'react'
import { pathStartPoint } from '../../lib/trackPath'
import styles from './TileGlyphs.module.css'

/*
 * One small mark per header tile, each drawn from the tile's own number rather than
 * as decoration. They sit still at rest and replay once while the tile is hovered or
 * focused (see TileGlyphs.module.css).
 */

/** The circuit's outline. Hover: a red line drives one lap from the start point. */
export function LapGlyph({ outline }: { outline: string | null | undefined }) {
  if (!outline) return null
  const [x, y] = pathStartPoint(outline)
  return (
    <svg className={styles.lap} viewBox="0 0 400 248" aria-hidden="true">
      <path d={outline} className={styles.track} />
      <path d={outline} pathLength={1} className={styles.trackLap} />
      <circle cx={x} cy={y} r="17" className={styles.trackStart} />
    </svg>
  )
}

const DROP = 'M12 1.5C12 1.5 21.5 12.6 21.5 19.6A9.5 9.4 0 0 1 2.5 19.6C2.5 12.6 12 1.5 12 1.5Z'

/** A drop filled to the rain chance. Hover: it refills from empty. */
export function RainGlyph({ pct }: { pct: number | null }) {
  const clip = useId()
  const height = (27.5 * (pct ?? 0)) / 100
  return (
    <svg className={styles.rain} viewBox="0 0 24 30" aria-hidden="true">
      <clipPath id={clip}>
        <path d={DROP} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect x="0" y={29 - height} width="24" height={height} className={styles.rainLevel} />
      </g>
      <path d={DROP} className={styles.rainEdge} />
    </svg>
  )
}

// A fixed jagged profile (−1…1); only its amplitude changes, so ratings compare by eye.
const TRACE = [0, 0.2, -0.3, 0.55, -0.75, 0.4, -1, 1, -0.6, 0.85, -0.35, 0.5, -0.2, 0]

/** A seismograph trace whose swing scales with the rating. Hover: it redraws. */
export function ChaosGlyph({ rating }: { rating: number | null }) {
  const swing = rating != null ? 1.5 + (rating / 100) * 12.5 : 0
  const step = 52 / (TRACE.length - 1)
  const points = TRACE.map(
    (v, i) => `${(1 + i * step).toFixed(1)},${(15 - v * swing).toFixed(1)}`,
  ).join(' ')
  return (
    <svg className={styles.chaos} viewBox="0 0 54 30" aria-hidden="true">
      <polyline points={points} pathLength={1} className={styles.trace} />
    </svg>
  )
}

/** Staggered grid slots, one per race on record, filled for each win from pole.
 * Hover: the slots light in order. */
export function PoleGlyph({ wins, races }: { wins: number; races: number }) {
  return (
    <svg className={styles.pole} viewBox="0 0 54 30" aria-hidden="true">
      {Array.from({ length: races }, (_, i) => (
        <rect
          key={i}
          x={54 - (races - i) * 9.5 + 1.5}
          y={i % 2 === 0 ? 3.5 : 15.5}
          width="7"
          height="11"
          rx="1"
          className={i < wins ? styles.slotWon : styles.slot}
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
    </svg>
  )
}
