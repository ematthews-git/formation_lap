import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import {
  DEFAULT_SEASON,
  pickFeaturedWeekend,
  useCalendarGridAverages,
  useCircuit,
  useCircuitRaceStats,
  useDrivers,
  useCircuitPodiums,
  useLapRecord,
  useRaceResults,
  useRaceTraces,
  useRaceWeekends,
  useSessions,
  useSimStats,
  useSimStrategies,
  useStandings,
  useStrategies,
  useWeather,
  weekendByRound,
} from './api/queries'
import { roundOverrideFromUrl } from './lib/format'
import { raceSession } from './lib/weather'
import { HeroBackdrop } from './components/HeroBackdrop/HeroBackdrop'
import { TopBar } from './components/TopBar/TopBar'
import { Header } from './components/Header/Header'
import { CircuitProfile } from './components/CircuitProfile/CircuitProfile'
import { WeatherStrip } from './components/WeatherStrip/WeatherStrip'
import { StrategyEngine } from './components/StrategyEngine/StrategyEngine'
import { RaceTrace } from './components/RaceTrace/RaceTrace'
import { QualiMetrics } from './components/QualiMetrics/QualiMetrics'
import { RaceTiming } from './components/RaceTiming/RaceTiming'
import { DriverForm } from './components/DriverForm/DriverForm'
import { ConstructorStandings } from './components/ConstructorStandings/ConstructorStandings'
import { PastResults } from './components/PastResults/PastResults'
import { WeekendSchedule } from './components/WeekendSchedule/WeekendSchedule'
import { Footer } from './components/Footer/Footer'
import { LoadingState, ErrorState } from './components/common/Status'
import { SectionBoundary } from './components/common/SectionBoundary'
import styles from './App.module.css'

const SEASON = DEFAULT_SEASON
const ROUND_OVERRIDE = roundOverrideFromUrl()

export default function App() {
  const weekends = useRaceWeekends(SEASON)
  const upcoming = pickFeaturedWeekend(weekends.data)
  // The upcoming race, unless the URL asks for another round (?round=N).
  const featured =
    ROUND_OVERRIDE != null
      ? (weekendByRound(weekends.data, ROUND_OVERRIDE) ?? upcoming)
      : upcoming

  const circuit = useCircuit(featured?.circuit_id)
  const lapRecord = useLapRecord(featured?.circuit_id)
  const circuitRaceStats = useCircuitRaceStats(featured?.circuit_id, SEASON)
  const calendarGridAverages = useCalendarGridAverages(SEASON)
  const strategies = useStrategies(SEASON, featured?.round_number)
  const simStrategies = useSimStrategies(SEASON, featured?.round_number)
  const simStats = useSimStats(SEASON, featured?.round_number)
  // Last season's engine parameters — the fallback when this season's sim hasn't
  // run yet. No previous-season rows exist yet, so this resolves empty for now.
  const simStatsLastSeason = useSimStats(SEASON - 1, featured?.round_number)
  const weather = useWeather(SEASON, featured?.round_number)
  const sessions = useSessions(SEASON, featured?.round_number)
  const drivers = useDrivers(SEASON)
  const standings = useStandings(SEASON)
  const constructorStandings = useStandings(SEASON, 'constructor')
  // Previous season's final standings feed the "LAST" column; derived from SEASON
  // so it rolls over cleanly when the app advances to the next season.
  const lastSeasonConstructors = useStandings(SEASON - 1, 'constructor')
  const raceResults = useRaceResults(SEASON)
  const podiums = useCircuitPodiums(featured?.circuit_id)
  const raceTraces = useRaceTraces(featured?.circuit_id)

  if (weekends.isError) {
    return (
      <div className={styles.fullState}>
        <ErrorState
          message={
            import.meta.env.DEV
              ? `Could not reach the API — is uvicorn running on :8000? (${(weekends.error as Error).message})`
              : 'the data feed is unreachable right now — please try again in a few minutes'
          }
        />
      </div>
    )
  }

  if (!featured) {
    return (
      <div className={styles.fullState}>
        {weekends.isLoading ? (
          <LoadingState label="Loading calendar" />
        ) : (
          <ErrorState
            message={`No race weekends found for ${SEASON}. Seed them: formation-data weekends seed --season ${SEASON}`}
          />
        )}
      </div>
    )
  }

  const totalRounds = weekends.data
    ? Math.max(...weekends.data.map((w) => w.round_number))
    : featured.round_number

  // Real lights-out instant for the countdown/clocks; undefined until the sessions
  // query resolves.
  const raceStart = sessions.data?.find((s) => s.kind === 'race')?.start_time
  // Undefined until the race has been run and its results saved.
  const winner = raceResults.data?.find(
    (r) => r.round_number === featured.round_number && r.position === 1,
  )

  return (
    <div className={styles.page}>
      <TopBar
        weekend={featured}
        raceStart={raceStart}
        circuit={circuit.data}
        lapRecord={lapRecord.data}
        raceWeather={raceSession(weather.data)}
        raceStats={circuitRaceStats.data}
        simStats={simStats.data}
        fallbackStats={simStatsLastSeason.data}
        winner={winner}
      />

      <div className={styles.stage}>
        <HeroBackdrop circuitId={featured.circuit_id} />
        <Header
          weekend={featured}
          circuit={circuit.data}
          lapRecord={lapRecord.data}
          totalRounds={totalRounds}
          raceStart={raceStart}
        />

        <main className={styles.main}>
        <section className={`${styles.splitWide} ${styles.profileRow}`}>
          <SectionBoundary label="Track">
            <CircuitProfile
              circuit={circuit.data}
              circuitLoading={circuit.isLoading}
              circuitError={circuit.isError}
              lapRecord={lapRecord.data}
              lapRecordLoading={lapRecord.isLoading}
              raceStats={circuitRaceStats.data}
            />
          </SectionBoundary>
          <SectionBoundary label="Weather">
            <WeatherStrip
              weather={weather.data}
              weatherLoading={weather.isLoading}
              weatherError={weather.isError}
              raceStats={circuitRaceStats.data}
            />
          </SectionBoundary>
        </section>

        <SectionBoundary label="Strategy">
          <StrategyEngine
            weekend={featured}
            circuitRaceStats={circuitRaceStats.data}
            circuitRaceStatsLoading={circuitRaceStats.isLoading}
            circuitRaceStatsError={circuitRaceStats.isError}
            historicalStrategies={strategies.data}
            historicalStrategiesLoading={strategies.isLoading}
            historicalStrategiesError={strategies.isError}
            simStrategies={simStrategies.data}
            simStrategiesLoading={simStrategies.isLoading}
            simStrategiesError={simStrategies.isError}
            simStats={simStats.data}
            simStatsLoading={simStats.isLoading}
            simStatsError={simStats.isError}
            fallbackStats={simStatsLastSeason.data}
            fallbackStatsLoading={simStatsLastSeason.isLoading}
          />
        </SectionBoundary>

        <SectionBoundary label="Race trace">
          <RaceTrace
            circuitId={featured.circuit_id}
            traces={raceTraces.data}
            loading={raceTraces.isLoading}
            error={raceTraces.isError}
          />
        </SectionBoundary>

        <section className={styles.splitWide}>
          <SectionBoundary label="Qualifying">
            <QualiMetrics
              raceStats={circuitRaceStats.data}
              loading={circuitRaceStats.isLoading}
              error={circuitRaceStats.isError}
              calendarAverages={calendarGridAverages.data}
            />
          </SectionBoundary>
          <SectionBoundary label="Race timing">
            <RaceTiming
              raceStats={circuitRaceStats.data}
              loading={circuitRaceStats.isLoading}
              error={circuitRaceStats.isError}
            />
          </SectionBoundary>
        </section>

        <section className={`${styles.splitWide} ${styles.alignStart}`}>
          <SectionBoundary label="Schedule">
            <WeekendSchedule
              timezone={circuit.data?.timezone}
              sessions={sessions.data}
              loading={sessions.isLoading}
              error={sessions.isError}
            />
          </SectionBoundary>
          <SectionBoundary label="Past results">
            <PastResults
              podiums={podiums.data}
              loading={podiums.isLoading}
              error={podiums.isError}
            />
          </SectionBoundary>
        </section>

        <section className={`${styles.splitWide} ${styles.alignStart}`}>
          <SectionBoundary label="Driver form">
            <DriverForm
              drivers={drivers.data}
              driversLoading={drivers.isLoading}
              driversError={drivers.isError}
              standings={standings.data}
              raceResults={raceResults.data}
            />
          </SectionBoundary>
          <SectionBoundary label="Constructors">
            <ConstructorStandings
              standings={constructorStandings.data}
              lastSeason={lastSeasonConstructors.data}
              loading={constructorStandings.isLoading}
              error={constructorStandings.isError}
            />
          </SectionBoundary>
        </section>
        </main>
      </div>
      <Footer />
      <Analytics />
      <SpeedInsights />
    </div>
  )
}
