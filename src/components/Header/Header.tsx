import { SHOW_DRAFTS } from '../../lib/drafts.ts'
import { PAGES } from '../../lib/routes.ts'
import ui from '../../styles/ui.module.css'
import styles from './Header.module.css'

export function Header() {
  return (
    <header className={styles.header}>
      <a href="#top" className={`${ui.lnk} ${styles.logo}`}>
        barak<span className={ui.acc}>.</span>inbal
      </a>
      <nav aria-label="Sections" className={styles.nav}>
        <a href="#work" className={`${ui.lnk} ${styles.link}`}>Work</a>
        <a href="#stack" className={`${ui.lnk} ${styles.link}`}>Stack</a>
        <a href="#experience" className={`${ui.lnk} ${styles.link}`}>Experience</a>
        {SHOW_DRAFTS && PAGES.map((page) => (
          <a key={page.id} href={page.href} className={`${ui.lnk} ${styles.link}`}>{page.label}</a>
        ))}
        <a href="#contact" className={`${ui.btn} ${styles.contact}`}>Contact</a>
      </nav>
    </header>
  )
}
