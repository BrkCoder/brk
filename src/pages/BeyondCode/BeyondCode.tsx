import { SiteShell } from '../../components/SiteShell/SiteShell.tsx'
import ui from '../../styles/ui.module.css'
import styles from './BeyondCode.module.css'

/* Placeholder hobbies and interests, as the design has them. */
const HOBBIES = ['A', 'B', 'C']
const INTERESTS = ['[Interest]', '[Interest]', '[Interest]', '[Interest]', '[Interest]']

export function BeyondCode() {
  return (
    <SiteShell current="beyond-code" footerGap={104}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          <span className={styles.mask}><span className={styles.up}>Beyond</span></span>{' '}
          <span className={styles.mask}><span className={`${styles.up} ${styles.second}`}>code<span className={ui.acc}>.</span></span></span>
        </h1>
        <p className={`${styles.fade} ${styles.intro}`}>What I build and do when the work editor is closed.</p>
      </section>

      <main className={styles.main}>
        <section aria-labelledby="bc-projects">
          <h2 id="bc-projects" className={`${ui.rv} ${styles.sectionTitle}`}>01 · Personal projects</h2>
          <div className={styles.projects}>
            <article className={`${styles.card} ${ui.rv} ${styles.project}`}>
              <div className={`${styles.projectMeta} ${styles.projectMetaRow}`}>
                <span>Web app · Hebrew · RTL</span>
                <span className={styles.status}>In progress</span>
              </div>
              <h3 className={styles.projectName}>Lineup</h3>
              <p className={`${styles.projectText} ${styles.pretty}`}>A booking and queue web app for barbershops, built in Hebrew and designed right-to-left from the first screen.</p>
            </article>
            <article className={`${styles.card} ${ui.rv} ${styles.project}`}>
              <div className={styles.projectMeta}>[TYPE] · [STACK]</div>
              <h3 className={styles.projectName}>[Project name]</h3>
              <p className={styles.projectText}>[One or two sentences on what it is and why you started it.]</p>
            </article>
          </div>
        </section>

        <section aria-labelledby="bc-hobbies">
          <h2 id="bc-hobbies" className={`${ui.rv} ${styles.sectionTitle}`}>02 · Hobbies</h2>
          <div className={styles.hobbies}>
            {HOBBIES.map((letter) => (
              <article key={letter} className={`${styles.card} ${ui.rv} ${styles.hobby}`}>
                <div className={`${styles.num} ${styles.letter}`} aria-hidden="true">{letter}</div>
                <h3 className={styles.hobbyName}>[Hobby]</h3>
                <p className={styles.hobbyText}>[A line on what you enjoy about it or how long you have done it.]</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="bc-interests">
          <h2 id="bc-interests" className={`${ui.rv} ${styles.sectionTitle}`}>03 · Interests</h2>
          <ul className={`${ui.rv} ${styles.interests}`}>
            {INTERESTS.map((interest, i) => (
              <li key={i} className={`${styles.chip} ${styles.interest}`}>{interest}</li>
            ))}
          </ul>
        </section>
      </main>
    </SiteShell>
  )
}
