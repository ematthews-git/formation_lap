import type { RaceResult } from '../../api/types'
import { CollapsiblePanel } from '../common/CollapsiblePanel'
import { EmptyState, ErrorState, LoadingState } from '../common/Status'
import { teamColor } from '../../lib/format'
import styles from './PastResults.module.css'

interface RaceGroup {
  season: number
  round: number
  podium: RaceResult[]
}

/** Group the flat (already season-desc, position-asc) rows into races. */
function groupRaces(results: RaceResult[]): RaceGroup[] {
  const groups: RaceGroup[] = []
  for (const r of results) {
    const last = groups[groups.length - 1]
    if (last && last.season === r.season && last.round === r.round_number) {
      last.podium.push(r)
    } else {
      groups.push({ season: r.season, round: r.round_number, podium: [r] })
    }
  }
  return groups
}

interface Props {
  podiums: RaceResult[] | undefined
  loading: boolean
  /** Query failure (network/5xx) — distinct from "no history at this circuit". */
  error?: boolean
}

export function PastResults({ podiums, loading, error }: Props) {
  const races = podiums ? groupRaces(podiums) : []

  return (
    <CollapsiblePanel
      label="Past results"
      meta={races.length > 0 ? `Last ${races.length} races` : undefined}
    >
      {loading && !podiums ? (
        <LoadingState label="Loading results" />
      ) : races.length > 0 ? (
        <div>
          {races.map((race) => {
            const [winner, ...runners] = race.podium
            return (
              <div key={`${race.season}-${race.round}`} className={styles.race}>
                <div className={styles.season}>’{String(race.season).slice(-2)}</div>
                <div className={styles.content}>
                  <div className={styles.winnerRow}>
                    <span className={styles.winner}>{winner.family_name}</span>
                    <span className={styles.team}>
                      <span
                        className={styles.teamDot}
                        style={{ background: teamColor(winner.team_id) }}
                      />
                      {winner.team}
                    </span>
                  </div>
                  {runners.length > 0 && (
                    <div className={styles.runners}>
                      {runners
                        .map((r) => `${r.position}. ${r.family_name}`)
                        .join(', ')}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : error ? (
        <ErrorState message="Couldn’t load past results" />
      ) : (
        <EmptyState
          label="No past results"
          hint="New venue or no race history at this circuit"
        />
      )}
    </CollapsiblePanel>
  )
}
