import type { RaceResult } from '../../api/types'
import { useCountdown } from '../../lib/useCountdown'
import { raceTarget } from '../../lib/circuitTime'
import styles from './Countdown.module.css'

/** F1's event time limit — treat the race as running for up to 3h after lights out. */
const RACE_WINDOW_MS = 3 * 3_600_000

/** Saira Condensed has no tabular-figures support and its digit glyphs vary
    widely in width, so `tabular-nums` alone can't stop per-tick jitter — pin
    each character to a fixed-width slot instead. */
function Digits({ value }: { value: string }) {
  return (
    <>
      {[...value].map((ch, i) => (
        <span key={i} className={styles.digit}>{ch}</span>
      ))}
    </>
  )
}

/** Ticking lights-out countdown — DD:HH:MM.SS. Once the race has been run
    its winner takes the clock's place. */
export function Countdown({
  raceDate,
  raceStart,
  winner,
}: {
  raceDate: string | undefined
  raceStart: string | undefined
  winner: RaceResult | undefined
}) {
  const target = raceTarget(raceDate, raceStart)
  const { d, h, m, s, done } = useCountdown(target)

  if (done) {
    const startMs = target ? Date.parse(target) : NaN
    const racing = !Number.isNaN(startMs) && Date.now() - startMs < RACE_WINDOW_MS
    if (winner) {
      return (
        <div className={styles.countdown}>
          <div className={styles.label}>Winner</div>
          <div className={styles.winner}>{winner.family_name}</div>
        </div>
      )
    }
    return (
      <div className={`${styles.raceState} ${racing ? styles.racing : ''}`}>
        {racing ? 'Race under way' : 'Race complete'}
      </div>
    )
  }

  return (
    <div className={styles.countdown}>
      <div className={styles.label}>Lights out in</div>
      <div className={styles.clock}>
        <Digits value={d} />:<Digits value={h} />:<Digits value={m} />
        <span className={styles.seconds}>.<Digits value={s} /></span>
      </div>
    </div>
  )
}
