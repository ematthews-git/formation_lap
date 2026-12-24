import { useMemo } from 'react'
import type { Circuit, LapRecord } from '../../api/types'
import { pathStartPoint, smoothOutline } from '../../lib/trackPath'
import { CircuitFigures } from '../common/CircuitFigures'
import { EmptyState } from '../common/Status'
import styles from './TrackTile.module.css'

interface Props {
  /** Expanded heading: the tile covers the race title once open. */
  heading: string
  circuit: Circuit | undefined
  lapRecord: LapRecord | null | undefined
  open: boolean
  onToggle: () => void
}

/**
 * The circuit's outline beside the race title, opening to the full page width. All
 * motion derives from `--track-open`, which the hero transitions (see
 * Header.module.css), so the parts stay in step and can reverse mid-way.
 */
export function TrackTile({ heading, circuit, lapRecord, open, onToggle }: Props) {
  const outline = circuit?.track_outline
  const path = useMemo(() => (outline ? smoothOutline(outline) : null), [outline])
  const [startX, startY] = outline ? pathStartPoint(outline) : [0, 0]

  return (
    <section className={`${styles.tile} ${open ? styles.open : ''}`} aria-label="Track map">
      <div className={styles.map}>
        {path ? (
          <svg viewBox="0 0 400 248" className={styles.svg} aria-hidden="true">
            <path d={path} className={styles.tarmac} />
            <path d={path} className={styles.line} />
            <path d={path} pathLength={1} className={styles.car} />
            <circle cx={startX} cy={startY} className={styles.start} />
          </svg>
        ) : (
          circuit && <EmptyState label="NEW CIRCUIT" hint="No track outline yet" />
        )}
      </div>

      <div className={styles.heading} aria-hidden={!open}>
        {heading}
        {circuit && <span className={styles.length}>{circuit.track_length_km.toFixed(3)} KM</span>}
      </div>

      <div className={styles.details} aria-hidden={!open}>
        <div className={styles.figures}>
          <CircuitFigures circuit={circuit} lapRecord={lapRecord} />
        </div>
        {/* Reserved for the detailed track data, which has no source yet. */}
        <div className={styles.reserved}>
          <EmptyState label="TRACK DATA" hint="Not available yet" />
        </div>
      </div>

      {/* Closed, this button's hit area covers the whole tile; open, only its corner,
          so the contents stay usable. */}
      <button
        type="button"
        className={styles.toggle}
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? 'Close track map' : 'Expand track map'}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={open ? 'M20 10h-6V4M4 14h6v6M14 10l6.5-6.5M10 14l-6.5 6.5' : 'M14 4h6v6M10 20H4v-6M20 4l-6.5 6.5M4 20l6.5-6.5'} />
        </svg>
      </button>
    </section>
  )
}
