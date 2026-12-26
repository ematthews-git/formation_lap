import type { RaceResult, RaceWeekend } from '../../api/types'
import { prettifyCircuit } from '../../lib/format'
import { Countdown } from './Countdown'
import { HeaderStrip, type HeaderStripProps } from './HeaderStrip'
import { NoticeSlot } from './NoticeSlot'
import styles from './TopBar.module.css'

interface TopBarProps extends HeaderStripProps {
  weekend: RaceWeekend
  /** Race session start time (UTC ISO) from the sessions feed; the countdown
      falls back to 13:00 UTC on race day until it resolves. */
  raceStart: string | undefined
  /** Undefined until the race's results are saved. */
  winner: RaceResult | undefined
}

/** Full-bleed header band above the hero photo: logo + race, key stats or weather,
 * and the countdown (or the winner once the race is run). */
export function TopBar({ weekend, raceStart, winner, ...strip }: TopBarProps) {
  return (
    <div className={styles.topBar}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.brandDot} />
          <span className={styles.brandName}>FORMATION_LAP</span>
          <span className={styles.race}>{prettifyCircuit(weekend.circuit_id)}</span>
        </div>
        <div className={styles.stats}>
          <NoticeSlot>
            <HeaderStrip {...strip} />
          </NoticeSlot>
        </div>
        <div className={styles.clock}>
          <Countdown raceDate={weekend.race_date} raceStart={raceStart} winner={winner} />
        </div>
      </div>
    </div>
  )
}
