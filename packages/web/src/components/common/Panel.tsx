import type { CSSProperties, ReactNode } from 'react'
import styles from './Panel.module.css'

interface PanelProps {
  children: ReactNode
  /** Use the stronger border (centrepiece panels). */
  strong?: boolean
  /** Frosted-glass surface — for panels layered over the hero photo. */
  frosted?: boolean
  /**
   * Rounded panel whose edge brightens on hover — the cue that it opens into a
   * detail view (click-to-expand isn't wired up yet). Pair with
   * `<PanelHeader expandable>` for the expand icon.
   */
  expandable?: boolean
  /** `data-jump` name the header tiles can scroll to (see lib/jumpTo). */
  anchor?: string
  className?: string
  style?: CSSProperties
}

/** Bordered dark surface — the base card used across every briefing section. */
export function Panel({ children, strong, frosted, expandable, anchor, className, style }: PanelProps) {
  return (
    <div
      className={`${styles.panel} ${strong ? styles.strong : ''} ${
        frosted ? styles.frosted : ''
      } ${expandable ? styles.expandable : ''} ${className ?? ''}`}
      style={style}
      data-jump={anchor}
    >
      {children}
    </div>
  )
}
