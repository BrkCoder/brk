import type { CSSProperties, ReactNode } from 'react'
import { BUILT_PAGES } from '../../lib/drafts.ts'
import { HOME_HREF, type PageId } from '../../lib/routes.ts'
import ui from '../../styles/ui.module.css'
import styles from './SiteShell.module.css'

type Props = {
  current: PageId
  /** Space above the footer: 96px on Blog, 104px on the other pages. */
  footerGap: 96 | 104
  /** The button class for the Contact link, when a page styles its buttons differently. */
  btnClassName?: string
  /** The page's base line-height: 1.6 on About, 1.55 on the other pages. */
  lineHeight?: 1.55 | 1.6
  /** What comes before the header, such as About's fixed scroll-progress bar. */
  top?: ReactNode
  children: ReactNode
}

export function SiteShell({ current, footerGap, btnClassName = styles.btn, lineHeight = 1.55, top, children }: Props) {
  return (
    <div className={styles.page} style={{ '--footer-gap': `${footerGap}px`, '--page-line-height': lineHeight } as CSSProperties}>
      {top}
      <header className={styles.header}>
        <a href={HOME_HREF} className={`${ui.lnk} ${styles.logo}`}>
          barak<span className={ui.acc}>.</span>inbal
        </a>
        <nav aria-label="Site" className={styles.nav}>
          <a href={HOME_HREF} className={`${ui.lnk} ${styles.link}`}>Home</a>
          {BUILT_PAGES.map((page) => page.id === current
            ? <a key={page.id} href={page.href} aria-current="page" className={`${styles.link} ${styles.current}`}>{page.label}</a>
            : <a key={page.id} href={page.href} className={`${ui.lnk} ${styles.link}`}>{page.label}</a>)}
          <a href="mailto:baribarakinbal@gmail.com" className={`${btnClassName} ${styles.contact}`}>Contact</a>
        </nav>
      </header>

      {children}

      <footer className={styles.footer}>
        <span>© 2026 Bari Barak Inbal</span>
        <div className={styles.footerLinks}>
          <a href="https://github.com/BrkCoder" className={`${ui.lnk} ${styles.link}`}>GitHub ↗</a>
          <a href="https://www.linkedin.com/in/bari-inbal-09205556/" className={`${ui.lnk} ${styles.link}`}>LinkedIn ↗</a>
          <a href={HOME_HREF} className={`${ui.lnk} ${styles.link}`}>Back home →</a>
        </div>
      </footer>
    </div>
  )
}
