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

/** Ticking lights-out countdown — DD:HH:MM.SS. Once the clock hits zero it flips
    to a race-underway / race-complete state instead of sitting at 00:00:00. */
export function Countdown({
  raceDate,
  raceStart,
}: {
  raceDate: string | undefined
  raceStart: string | undefined
}) {
  const target = raceTarget(raceDate, raceStart)
  const { d, h, m, s, done } = useCountdown(target)

  if (done) {
    const startMs = target ? Date.parse(target) : NaN
    const racing = !Number.isNaN(startMs) && Date.now() - startMs < RACE_WINDOW_MS
    return (
      <div className={styles.raceState}>
        {racing ? 'LIGHTS OUT' : 'RACE COMPLETE'}
      </div>
    )
  }

  return (
    <div className={styles.countdown}>
      <div className={styles.label}>LIGHTS OUT IN</div>
      <div className={styles.clock}>
        <Digits value={d} />:<Digits value={h} />:<Digits value={m} />
        <span className={styles.seconds}>.<Digits value={s} /></span>
      </div>
    </div>
  )
}
