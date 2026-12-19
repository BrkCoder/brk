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
        <a href="#contact" className={`${ui.btn} ${styles.contact}`}>Contact</a>
      </nav>
    </header>
  )
}
