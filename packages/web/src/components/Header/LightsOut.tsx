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
      <span className={styles.label}>LIGHTS OUT</span>
      <span>{formatClock(target, timezone)} circuit</span>
      <span>//</span>
      <span>{formatClock(target)} local</span>
    </div>
  )
}
