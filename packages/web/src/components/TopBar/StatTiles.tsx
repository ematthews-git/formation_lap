import type { ReactNode } from 'react'
import type {
  Circuit,
  CircuitRaceStats,
  LapRecord,
  SimRaceStats,
  WeatherForecast,
} from '../../api/types'
import { calendarRank, rankToGauge } from '../../lib/engineStats'
import { formatLapTime } from '../../lib/format'
import { jumpTo } from '../../lib/jumpTo'
import { useCountUp } from '../../lib/useCountUp'
import { ChaosGlyph, LapGlyph, PoleGlyph, RainGlyph } from './TileGlyphs'
import styles from './StatTiles.module.css'

export interface StatTilesProps {
  circuit: Circuit | undefined
  lapRecord: LapRecord | null | undefined
  raceWeather: WeatherForecast | undefined
  raceStats: CircuitRaceStats | null | undefined
  simStats: SimRaceStats | null | undefined
  /** Last season's sim stats, used for chaos when this season's sim hasn't run —
      the same fallback the strategy panel uses. */
  fallbackStats: SimRaceStats | null | undefined
  /** Swaps the strip to its weather view. */
  onShowWeather: () => void
}

/** The weekend's headline numbers. Each tile leads to where its number came from: a
 * place on the page, or the strip's own weather view. */
export function StatTiles({
  circuit,
  lapRecord,
  raceWeather,
  raceStats,
  simStats,
  fallbackStats,
  onShowWeather,
}: StatTilesProps) {
  const races = raceStats?.stats?.meta?.n_races ?? 0

  // Rain: the race-day forecast once it's published (≤10 days out). Before that, how
  // often recent races here saw rain, and the sub-line says which one is showing.
  const dryShare = raceStats?.stats?.weather?.dry_race_share
  const wetShare = dryShare != null ? 1 - dryShare : null
  const rain = raceWeather?.rain_probability ?? (wetShare != null ? wetShare * 100 : null)
  const rainSub = raceWeather
    ? 'Race forecast'
    : wetShare != null
      ? `${Math.round(wetShare * races)} of last ${races} wet`
      : undefined

  const chaosField = (simStats ?? fallbackStats)?.stats?.race_stats?.chaos
  const chaos = rankToGauge(chaosField)
  const chaosRank = calendarRank(chaosField)

  const poleRate = raceStats?.stats?.grid?.pole_to_win_rate
  const poleWins = poleRate != null ? Math.round(poleRate * races) : 0

  const animatedRain = useCountUp(rain)
  const animatedChaos = useCountUp(chaos)
  const animatedPole = useCountUp(poleRate != null ? poleRate * 100 : null)

  return (
    <nav className={styles.tiles} aria-label="Key stats">
      <Tile
        label="Fastest lap"
        value={lapRecord ? formatLapTime(lapRecord.lap_time_seconds) : null}
        sub={lapRecord ? `${lapRecord.family_name} ’${String(lapRecord.year).slice(-2)}` : undefined}
        glyph={<LapGlyph outline={circuit?.track_outline} />}
        onSelect={() => jumpTo('lap-record')}
      />
      <Tile
        label="Chance of rain"
        value={animatedRain != null ? Math.round(animatedRain) : null}
        unit="%"
        sub={rainSub}
        glyph={<RainGlyph pct={animatedRain} />}
        onSelect={onShowWeather}
      />
      <Tile
        label="Chaos rating"
        value={animatedChaos != null ? Math.round(animatedChaos) : null}
        unit="/100"
        sub={
          chaosRank
            ? `Rank ${chaosRank.rank} of ${chaosRank.of}${simStats ? '' : ', last yr'}`
            : undefined
        }
        glyph={<ChaosGlyph rating={animatedChaos} />}
        onSelect={() => jumpTo('chaos-rating', 'strategy-engine')}
      />
      <Tile
        label="Pole to win"
        value={animatedPole != null ? Math.round(animatedPole) : null}
        unit="%"
        sub={poleRate != null ? `${poleWins} of last ${races}` : undefined}
        glyph={<PoleGlyph wins={poleWins} races={poleRate != null ? races : 0} />}
        onSelect={() => jumpTo('pole-to-win', 'quali-metrics')}
      />
    </nav>
  )
}

function Tile({
  label,
  value,
  unit,
  sub,
  glyph,
  onSelect,
}: {
  label: string
  /** null = nothing on file for this weekend. */
  value: string | number | null
  unit?: string
  sub?: string
  glyph: ReactNode
  onSelect: () => void
}) {
  return (
    <button type="button" className={styles.tile} onClick={onSelect}>
      <span className={styles.label}>{label}</span>
      <svg className={styles.arrow} viewBox="0 0 10 10" aria-hidden="true">
        <path d="M5 1v7.5M1.8 5.4 5 8.6l3.2-3.2" />
      </svg>
      <span className={`${styles.value} ${value == null ? styles.valueEmpty : ''}`}>
        {value ?? '—'}
        {value != null && unit && <span className={styles.unit}>{unit}</span>}
      </span>
      <span className={styles.sub}>{sub ?? 'No data yet'}</span>
      {/* An empty drop would read as 0%, so no value means no mark. */}
      {value != null && <span className={styles.glyph}>{glyph}</span>}
    </button>
  )
}
