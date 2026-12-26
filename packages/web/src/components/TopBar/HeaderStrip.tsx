import { useEffect, useRef, useState } from 'react'
import type { WeatherForecast } from '../../api/types'
import { useNotice } from '../../lib/notice'
import { raceSession } from '../../lib/weather'
import { StatTiles, type StatTilesProps } from './StatTiles'
import { WeatherView } from './WeatherView'
import styles from './HeaderStrip.module.css'

/** How long the stats stay up before the weather takes over. */
const STATS_MS = 10_000

export interface HeaderStripProps
  extends Omit<StatTilesProps, 'raceWeather' | 'onShowWeather'> {
  /** One forecast per session; empty or undefined until it's published. */
  weather: WeatherForecast[] | undefined
  weatherLoading: boolean
  weatherError: boolean
}

/** The middle of the header. It opens on the key stats, which show what's on the page,
 * then changes to the weather once and stays there; after that, or after any manual
 * switch, only the button changes it. The change waits while someone is pointing at the
 * strip, tabbing through it, or being shown a message in its place. */
export function HeaderStrip({ weather, weatherLoading, weatherError, ...stats }: HeaderStripProps) {
  const [view, setView] = useState<'stats' | 'weather'>('stats')
  const [settled, setSettled] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const switchRef = useRef<HTMLButtonElement>(null)
  const notice = useNotice()

  const held = hovered || focused || notice.visible
  const other = view === 'stats' ? 'weather' : 'stats'

  const show = (next: 'stats' | 'weather') => {
    setView(next)
    setSettled(true)
  }

  useEffect(() => {
    if (settled || held) return
    const timer = window.setTimeout(() => {
      setView('weather')
      setSettled(true)
    }, STATS_MS)
    return () => window.clearTimeout(timer)
  }, [settled, held])

  return (
    <div
      className={styles.strip}
      // Mouse only: a tap would otherwise leave the strip held.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
    >
      <button
        ref={switchRef}
        type="button"
        className={styles.switch}
        onClick={() => show(other)}
        aria-label={`Show ${other}`}
        title={`Show ${other}`}
      >
        <svg
          viewBox="0 0 16 16"
          className={view === 'stats' ? styles.current : undefined}
          aria-hidden="true"
        >
          <path d="M3 13V8.5M8 13V3M13 13V6" />
        </svg>
        <svg
          viewBox="0 0 16 16"
          className={view === 'weather' ? styles.current : undefined}
          aria-hidden="true"
        >
          <path d="M4.6 12.5h6.9a2.6 2.6 0 0 0 .3-5.2 3.9 3.9 0 0 0-7.5-.6 2.9 2.9 0 0 0 .3 5.8Z" />
        </svg>
      </button>

      <div className={styles.window}>
        <div
          className={`${styles.view} ${view === 'stats' ? '' : styles.above}`}
          inert={view !== 'stats'}
        >
          <StatTiles
            {...stats}
            raceWeather={raceSession(weather)}
            onShowWeather={() => {
              // The pressed tile is about to leave, so keep keyboard focus on the strip.
              switchRef.current?.focus({ preventScroll: true })
              show('weather')
            }}
          />
        </div>
        <div
          className={`${styles.view} ${view === 'weather' ? '' : styles.below}`}
          inert={view !== 'weather'}
        >
          <WeatherView
            weather={weather}
            loading={weatherLoading}
            error={weatherError}
            raceStats={stats.raceStats}
          />
        </div>
      </div>
    </div>
  )
}
