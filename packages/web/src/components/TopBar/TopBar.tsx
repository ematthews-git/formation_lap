import type { RaceWeekend } from '../../api/types'
import { prettifyCircuit } from '../../lib/format'
import { Countdown } from './Countdown'
import { NoticeSlot } from './NoticeSlot'
import { StatTiles, type StatTilesProps } from './StatTiles'
import styles from './TopBar.module.css'

interface TopBarProps extends StatTilesProps {
  weekend: RaceWeekend
  /** Race session start time (UTC ISO) from the sessions feed; the countdown
      falls back to 13:00 UTC on race day until it resolves. */
  raceStart: string | undefined
}

/** Full-bleed header band above the hero photo: logo + race, key stats, countdown. */
export function TopBar({ weekend, raceStart, ...stats }: TopBarProps) {
  return (
    <div className={styles.topBar}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.brandDot} />
          <span className={styles.brandName}>FORMATION_LAP</span>
          <span className={styles.race}>// {prettifyCircuit(weekend.circuit_id)}</span>
        </div>
        <div className={styles.stats}>
          <NoticeSlot>
            <StatTiles {...stats} />
          </NoticeSlot>
        </div>
        <div className={styles.clock}>
          <Countdown raceDate={weekend.race_date} raceStart={raceStart} />
        </div>
      </div>
    </div>
  )
}
