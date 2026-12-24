import type { ReactNode } from 'react'
import type { CircuitRaceStats, WeatherForecast } from '../../api/types'
import { CollapsiblePanel } from '../common/CollapsiblePanel'
import { EmptyState, ErrorState, LoadingState } from '../common/Status'
import { raceSession, sessionShort } from '../../lib/weather'
import styles from './WeatherStrip.module.css'

interface Props {
  weather: WeatherForecast[] | undefined
  weatherLoading: boolean
  /** Query failure (network/5xx) — distinct from "forecast not published yet". */
  weatherError?: boolean
  /** Historical climatology for the circuit — feeds the dry-race / avg-temp tiles. */
  raceStats: CircuitRaceStats | null | undefined
}

export function WeatherStrip({ weather, weatherLoading, weatherError, raceStats }: Props) {
  const race = raceSession(weather)
  const climate = raceStats?.stats?.weather
  // The forecast (high/low/wind) lands ≤10 days out; the climatology tiles are
  // available year-round, so the panel is populated once either source resolves.
  const hasAny = !!race || !!climate

  return (
    <CollapsiblePanel
      label="Weather"
      meta={race ? race.condition : undefined}
      frosted
      expandable
      anchor="met-forecast"
      className={styles.panel}
    >
      {weatherLoading && !hasAny ? (
        <div className={styles.fill}>
          <LoadingState label="Loading forecast" />
        </div>
      ) : hasAny ? (
        <Forecast race={race} sessions={weather} climate={climate} />
      ) : weatherError ? (
        <div className={styles.fill}>
          <ErrorState message="couldn't load the forecast" />
        </div>
      ) : (
        <div className={styles.fill}>
          <EmptyState
            label="Forecast pending"
            hint="Forecast is available when Grand Prix is 10 days away"
          />
        </div>
      )}
    </CollapsiblePanel>
  )
}

function Forecast({
  race,
  sessions,
  climate,
}: {
  race: WeatherForecast | undefined
  sessions: WeatherForecast[] | undefined
  climate: CircuitRaceStats['stats']['weather']
}) {
  const highLow = race
    ? `${Math.round(race.temp_high_c)}° / ${Math.round(race.temp_low_c)}°`
    : '—'
  const airTemp = climate?.avg_air_temp_c
  const trackTemp = climate?.avg_track_temp_c
  const dryShare = climate?.dry_race_share
  const airTrack =
    airTemp == null && trackTemp == null
      ? '—'
      : `${airTemp != null ? `${Math.round(airTemp)}°` : '—'} / ${
          trackTemp != null ? `${Math.round(trackTemp)}°` : '—'
        }`
  const hasSessions = !!sessions && sessions.length > 0
  const maxRain = Math.max(10, ...(sessions ?? []).map((s) => s.rain_probability))

  return (
    <>
      <div className={styles.stats}>
        <Stat label="High / low" value={highLow} />
        <Stat label="Avg air / track" value={airTrack} left />
        <Stat
          label="Wind"
          value={race ? Math.round(race.wind_speed_kph) : '—'}
          unit={race ? 'km/h' : undefined}
        />
        <Stat
          label="Dry races"
          value={dryShare != null ? Math.round(dryShare * 100) : '—'}
          unit={dryShare != null ? '%' : undefined}
          left
          anchor="dry-races"
        />
      </div>

      <div className={styles.chart} data-jump="rain-forecast">
        <div className={styles.chartLabel}>Chance of rain by session</div>
        {hasSessions ? (
          <div className={styles.bars}>
            {sessions!.map((s) => (
              <div key={s.session_kind} className={styles.barCol}>
                <span className={styles.barPct}>{s.rain_probability}%</span>
                <div
                  className={styles.bar}
                  style={{ height: `${Math.max(3, (s.rain_probability / maxRain) * 42)}px` }}
                />
                <span className={styles.barName}>{sessionShort(s.session_kind)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.chartPending}>Forecast arrives 10 days before the race</div>
        )}
      </div>
    </>
  )
}

function Stat({
  label,
  value,
  unit,
  color,
  left,
  anchor,
}: {
  label: string
  value: ReactNode
  unit?: string
  color?: string
  left?: boolean
  /** `data-jump` name (see lib/jumpTo). */
  anchor?: string
}) {
  return (
    <div className={`${styles.cell} ${left ? styles.cellLeft : ''}`} data-jump={anchor}>
      <div className={styles.cellLabel}>{label}</div>
      <div className={styles.cellValue} style={color ? { color } : undefined}>
        {value}
        {unit && <span className={styles.cellUnit}>{unit}</span>}
      </div>
    </div>
  )
}
