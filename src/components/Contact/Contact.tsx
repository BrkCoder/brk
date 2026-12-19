import ui from '../../styles/ui.module.css'
import styles from './Contact.module.css'

export function Contact() {
  return (
    <section id="contact" className={styles.contact}>
      <div className={`${ui.rv} ${styles.note}`}>English &amp; Hebrew · replies within a day</div>
      <h2 className={`${ui.rv} ${styles.title}`}>
        Let’s build<br />something<span className={ui.acc}>.</span>
      </h2>
      <a href="mailto:baribarakinbal@gmail.com" className={`${ui.lnk} ${ui.rv} ${styles.email}`}>baribarakinbal@gmail.com</a>
      <footer id="cv" className={styles.footer}>
        <span>© 2026 Bari Barak Inbal</span>
        <div className={styles.footerLinks}>
          <a href="https://github.com/BrkCoder" className={`${ui.lnk} ${styles.footerLink}`}>GitHub ↗</a>
          <a href="https://www.linkedin.com/in/bari-inbal-09205556/" className={`${ui.lnk} ${styles.footerLink}`}>LinkedIn ↗</a>
          <a href="#top" className={`${ui.lnk} ${styles.footerLink}`}>Back to top ↑</a>
        </div>
      </footer>
    </section>
  )
}
