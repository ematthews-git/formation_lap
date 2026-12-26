import type { Circuit, LapRecord } from '../../api/types'
import { formatLapTime } from '../../lib/format'
import styles from './CircuitFigures.module.css'

/** The lap to beat, in timing-screen purple, and the race length. Shown under the race
 * title and inside the opened track tile (which covers the title). */
export function CircuitFigures({
  circuit,
  lapRecord,
}: {
  circuit: Circuit | undefined
  lapRecord: LapRecord | null | undefined
}) {
  return (
    <dl className={styles.figures}>
      <div className={lapRecord ? styles.fastest : undefined} data-jump="lap-record">
        <dt className={styles.label}>
          Fastest lap
          {lapRecord && (
            <span className={styles.holder}>
              {lapRecord.family_name}, {lapRecord.year}
            </span>
          )}
        </dt>
        <dd className={styles.value}>
          {lapRecord ? formatLapTime(lapRecord.lap_time_seconds) : '—'}
        </dd>
      </div>
      <div>
        <dt className={styles.label}>Laps</dt>
        <dd className={styles.value}>{circuit?.num_laps ?? '—'}</dd>
      </div>
    </dl>
  )
}
