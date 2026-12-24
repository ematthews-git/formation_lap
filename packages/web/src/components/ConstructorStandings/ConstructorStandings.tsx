import type { Standing } from '../../api/types'
import { CollapsiblePanel } from '../common/CollapsiblePanel'
import { EmptyState, ErrorState, LoadingState } from '../common/Status'
import { teamColor } from '../../lib/format'
import styles from './ConstructorStandings.module.css'

interface Props {
  standings: Standing[] | undefined
  /** Previous season's final standings — the "Last year" column. */
  lastSeason: Standing[] | undefined
  loading: boolean
  error: boolean
}

export function ConstructorStandings({
  standings,
  lastSeason,
  loading,
  error,
}: Props) {
  const rows = (standings ?? [])
    .filter((s) => s.type === 'constructor')
    .sort((a, b) => a.position - b.position)
  const afterRound = rows[0]?.after_round

  // Last season's finishing position, by team_id: a lineage key, so a rebranded team
  // (e.g. Sauber → Audi) still lines up; a new entrant has no prior finish.
  const lastFinishByTeam = new Map<string, number>()
  for (const s of lastSeason ?? []) {
    if (s.type === 'constructor' && s.team_id) {
      lastFinishByTeam.set(s.team_id, s.position)
    }
  }

  return (
    <CollapsiblePanel
      label="Constructors"
      meta={afterRound != null ? `After round ${afterRound}` : undefined}
    >
      <div className={styles.headRow}>
        <span>#</span>
        <span>Team</span>
        <span className={styles.right}>Last year</span>
        <span className={styles.right}>Points</span>
      </div>

      {error ? (
        <ErrorState message="Could not load constructor standings" />
      ) : loading && !standings ? (
        <LoadingState label="Loading standings" />
      ) : rows.length > 0 ? (
        rows.map((s) => {
          const lastYr = s.team_id ? (lastFinishByTeam.get(s.team_id) ?? null) : null
          return (
            <div key={s.name} className={styles.row}>
              <span
                className={styles.accentBar}
                style={{ background: teamColor(s.team_id) }}
              />
              <span className={styles.pos}>
                {String(s.position).padStart(2, '0')}
              </span>
              <span className={styles.team}>{s.name}</span>
              <span className={`${styles.right} ${styles.lastYr}`}>
                {lastYr != null ? `P${lastYr}` : '—'}
              </span>
              <span className={styles.pts}>{s.points}</span>
            </div>
          )
        })
      ) : (
        <EmptyState label="No standings" />
      )}
    </CollapsiblePanel>
  )
}
