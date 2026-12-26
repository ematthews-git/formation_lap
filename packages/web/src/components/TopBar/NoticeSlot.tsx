import type { ReactNode } from 'react'
import { useNotice } from '../../lib/notice'
import styles from './NoticeSlot.module.css'

/** Holds the header's stats and weather and slides them up out of the way while there's a
 * message to show (see lib/notice). */
export function NoticeSlot({ children }: { children: ReactNode }) {
  const { text, visible } = useNotice()
  return (
    <div className={`${styles.slot} ${visible ? styles.showing : ''}`}>
      <div className={styles.content} inert={visible}>
        {children}
      </div>
      <div className={styles.notice} aria-hidden="true">
        {text}
      </div>
      <div className={styles.announce} role="status">
        {visible ? text : ''}
      </div>
    </div>
  )
}
