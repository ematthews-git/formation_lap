import { useEffect, useRef, useState } from 'react'
import type { Circuit, LapRecord, RaceWeekend } from '../../api/types'
import { formatRaceDate, prettifyCircuit } from '../../lib/format'
import { showNotice } from '../../lib/notice'
import { CircuitFigures } from '../common/CircuitFigures'
import { TrackTile } from '../TrackTile/TrackTile'
import { LightsOut } from './LightsOut'
import styles from './Header.module.css'

interface HeaderProps {
  weekend: RaceWeekend
  circuit: Circuit | undefined
  lapRecord: LapRecord | null | undefined
  totalRounds: number
  /** Race session start time (UTC ISO) from the sessions feed; the lights-out
      times fall back to 13:00 UTC on race day until it resolves. */
  raceStart: string | undefined
}

export function Header({ weekend, circuit, lapRecord, totalRounds, raceStart }: HeaderProps) {
  const [trackOpen, setTrackOpen] = useState(false)

  const trackRef = useRef<HTMLDivElement>(null)

  // While the track tile is open the rest of the page is dimmed, and a click anywhere
  // off the tile (or Escape) collapses it.
  useEffect(() => {
    if (!trackOpen) return
    const touch = window.matchMedia('(pointer: coarse)').matches
    const dismissNotice = showNotice(
      `${touch ? 'Tap' : 'Click'} anywhere outside the map to collapse`,
    )
    // Captured and stopped, so the click doesn't also press whatever it landed on.
    const onClick = (e: MouseEvent) => {
      if (trackRef.current?.contains(e.target as Node)) return
      e.preventDefault()
      e.stopPropagation()
      setTrackOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrackOpen(false)
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('keydown', onKey)
    return () => {
      dismissNotice()
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [trackOpen])

  return (
    <header className={styles.header}>
      <div className={`${styles.inner} ${trackOpen ? styles.trackOpen : ''}`}>
        <div className={styles.text}>
          <div className={styles.heading}>
            <div className={styles.roundLine}>
              <span className={styles.round}>
                ROUND_{String(weekend.round_number).padStart(2, '0')} / {totalRounds}
              </span>
              <span className={styles.championship}>
                FIA F1 WORLD CHAMPIONSHIP · {weekend.season}
              </span>
              {weekend.is_sprint && <span className={styles.sprint}>SPRINT</span>}
            </div>

            <h1 className={styles.title}>{weekend.event_name}</h1>

            {/* circuit meta + lights-out times */}
            <div className={styles.metaLine}>
              <div className={styles.meta}>
                <span>{prettifyCircuit(weekend.circuit_id)} Circuit</span>
                {circuit && (
                  <>
                    <span>//</span>
                    <span>{circuit.country}</span>
                  </>
                )}
                <span>//</span>
                <span>{formatRaceDate(weekend.race_date)}</span>
              </div>

              <LightsOut
                raceDate={weekend.race_date}
                raceStart={raceStart}
                timezone={circuit?.timezone}
              />
            </div>
          </div>

          <CircuitFigures circuit={circuit} lapRecord={lapRecord} />
        </div>

        <div className={styles.dim} aria-hidden="true" />

        <div className={styles.track} ref={trackRef}>
          <TrackTile
            heading={weekend.event_name}
            circuit={circuit}
            lapRecord={lapRecord}
            open={trackOpen}
            onToggle={() => setTrackOpen((o) => !o)}
          />
        </div>
      </div>
    </header>
  )
}
