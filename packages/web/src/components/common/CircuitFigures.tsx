import type { ReactNode } from 'react'
import type { Circuit, LapRecord } from '../../api/types'
import { formatLapTime } from '../../lib/format'
import styles from './CircuitFigures.module.css'

/** The circuit's four headline numbers as a row of tiles: under the race title, and
 * inside the opened track tile (which covers the title). */
export function CircuitFigures({
  circuit,
  lapRecord,
}: {
  circuit: Circuit | undefined
  lapRecord: LapRecord | null | undefined
}) {
  return (
    <div className={styles.wrap}>
      <dl className={styles.figures}>
        <Figure label="FASTEST LAP">
          {lapRecord ? formatLapTime(lapRecord.lap_time_seconds) : '—'}
          {lapRecord && (
            <span className={styles.driver}>
              {lapRecord.family_name} ’{String(lapRecord.year).slice(-2)}
            </span>
          )}
        </Figure>
        <Figure label="LAPS">{circuit?.num_laps ?? '—'}</Figure>
        <Figure label="CORNERS">{circuit?.num_corners ?? '—'}</Figure>
        <Figure label="STRAIGHT MODE ZONES">{circuit?.sm_zones ?? '—'}</Figure>
      </dl>
    </div>
  )
}

function Figure({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.figure}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.value}>{children}</dd>
    </div>
  )
}
