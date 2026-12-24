import { formatClock, raceTarget } from '../../lib/circuitTime'
import styles from './LightsOut.module.css'

/** The two fixed lights-out times (circuit-local + viewer-local). Static. */
export function LightsOut({
  raceDate,
  raceStart,
  timezone,
}: {
  raceDate: string | undefined
  raceStart: string | undefined
  /** The circuit's IANA zone; undefined until the circuit loads. */
  timezone: string | undefined
}) {
  const target = raceTarget(raceDate, raceStart)

  return (
    <div className={styles.times}>
      <div className={styles.timeRow}>
        <span className={styles.timeLabel}>LIGHTS OUT · CIRCUIT</span>
        <span className={styles.timeValue}>{formatClock(target, timezone)}</span>
      </div>
      <div className={styles.timeRow}>
        <span className={styles.timeLabel}>LIGHTS OUT · LOCAL</span>
        <span className={styles.timeValue}>{formatClock(target)}</span>
      </div>
    </div>
  )
}
