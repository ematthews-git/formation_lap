import type { CircuitRaceStats, WeatherForecast } from '../../api/types'
import { raceSession, sessionShort } from '../../lib/weather'
import styles from './WeatherView.module.css'

/** The weekend's weather in the header: race-day conditions, how often it stays dry
 * here, and the chance of rain for each session. */
export function WeatherView({
  weather,
  loading,
  error,
  raceStats,
}: {
  weather: WeatherForecast[] | undefined
  loading: boolean
  error: boolean
  raceStats: CircuitRaceStats | null | undefined
}) {
  const race = raceSession(weather)
  const condition = race && race.condition !== 'Unknown' ? race.condition : 'Race day'
  const races = raceStats?.stats?.meta?.n_races ?? 0
  const dryShare = raceStats?.stats?.weather?.dry_race_share

  return (
    <section className={styles.weather} aria-label="Weather">
      <Reading
        label="High / low"
        value={race && `${Math.round(race.temp_high_c)}° / ${Math.round(race.temp_low_c)}°`}
        sub={race ? condition : 'No forecast yet'}
      />
      <Reading
        label="Wind"
        value={race && Math.round(race.wind_speed_kph)}
        unit="km/h"
        sub={race ? 'Race day' : 'No forecast yet'}
      />
      <Reading
        label="Past dry races"
        value={dryShare != null ? Math.round(dryShare * races) : undefined}
        unit={`of ${races}`}
        sub={dryShare != null ? 'Most recent races' : 'No data yet'}
      />
      <div className={styles.rain}>
        <div className={styles.label}>Chance of rain by session</div>
        {weather && weather.length > 0 ? (
          <ol className={styles.sessions}>
            {weather.map((s) => (
              <li
                key={s.session_kind}
                className={s.session_kind === 'race' ? styles.race : undefined}
              >
                <span className={styles.session}>
                  <abbr title={s.session_name}>{sessionShort(s.session_kind)}</abbr>
                  <span className={styles.chance}>{s.rain_probability}%</span>
                </span>
                <span className={styles.meter}>
                  <span style={{ width: `${s.rain_probability}%` }} />
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <div className={styles.pending}>
            {loading
              ? 'Loading forecast'
              : error
                ? 'Couldn’t load the forecast'
                : 'Forecast arrives 10 days before the race'}
          </div>
        )}
      </div>
    </section>
  )
}

function Reading({
  label,
  value,
  unit,
  sub,
}: {
  label: string
  /** Undefined = nothing on file for this weekend. */
  value: string | number | undefined
  unit?: string
  sub: string
}) {
  return (
    <div className={styles.reading}>
      <div className={styles.label}>{label}</div>
      <div className={`${styles.value} ${value == null ? styles.valueEmpty : ''}`}>
        {value ?? '—'}
        {value != null && unit && <span className={styles.unit}>{unit}</span>}
      </div>
      <div className={styles.sub}>{sub}</div>
    </div>
  )
}
