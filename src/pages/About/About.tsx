import { SiteShell } from '../../components/SiteShell/SiteShell.tsx'
import ui from '../../styles/ui.module.css'
import styles from './About.module.css'

const JOURNEY = [
  { years: '2010 — 2014', place: 'Ben-Gurion University', role: 'B.Sc. in Computer Science' },
  { years: '2014 — 2016', place: 'Kerensen Consulting', role: 'Junior full stack, AngularJS and Java' },
  { years: '2016 — 2020', place: 'mPrest Systems', role: 'Real-time interfaces, first mentoring' },
  { years: '2020 — 2022', place: 'Varonis', role: 'Senior frontend, performance and tests' },
  { years: '2022 — 2025', place: 'Solitics', role: 'Lead frontend, Angular, React, Node.js' },
  { years: '2025 — now', place: 'Keyzar Jewelry', role: 'Lead frontend, Shopify storefront' },
]

const PRINCIPLES = [
  { title: 'Fewer steps for the user.', text: 'The best UI work removes things. At Solitics, reworking report generation took the flow from five steps to three.' },
  { title: 'Reusable beats rewritten.', text: 'Build it once, well, and share it: 22 loaders on npm, and 20 UI components adopted across 3 modules at mPrest.' },
  { title: 'Speed is a feature.', text: 'People feel performance before they notice design. At Varonis, a key screen got 30% faster to load.' },
  { title: 'Tested before trusted.', text: 'Critical flows get automated coverage: 50 tests added at Varonis, and Playwright on the key shopping flows at Keyzar.' },
]

/* Placeholder traits, as the design has them. */
const TRAITS = ['[Trait]', '[Trait]', '[Trait]']

export function About() {
  return (
    <SiteShell current="about" footerGap={104}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          <span className={styles.mask}><span className={styles.up}>About<span className={ui.acc}>.</span></span></span>
        </h1>
      </section>

      <main className={styles.main}>
        <section aria-labelledby="ab-me" className={`${styles.fade} ${styles.me}`}>
          <div className={styles.portrait}>Your portrait</div>
          <div className={styles.meText}>
            <div className={styles.eyebrow}>01 · Who I am</div>
            <h2 id="ab-me" className={styles.heading}>Hi, I’m Bari.</h2>
            <p className={styles.lead}>I’m a web developer based in Israel. I studied Computer Science at Ben-Gurion University and have spent more than ten years building product UIs in Angular and React. Today I lead frontend at Keyzar Jewelry.</p>
            <p className={styles.body}>[Two or three sentences on who you are as a person: how you work with a team, what you are curious about, what colleagues would say about you.]</p>
            <ul className={styles.traits}>
              {TRAITS.map((trait, i) => <li key={i} className={styles.trait}>{trait}</li>)}
            </ul>
          </div>
        </section>

        <section aria-labelledby="ab-journey">
          <div className={`${ui.rv} ${styles.eyebrow} ${styles.eyebrowSpaced}`}>02 · Professional journey</div>
          <h2 id="ab-journey" className={`${ui.rv} ${styles.heading} ${styles.journeyHeading}`}>From AngularJS and Java to React 19.</h2>
          <ol className={styles.timeline}>
            {JOURNEY.map((stop, i) => (
              <li key={stop.years} className={`${styles.stop} ${ui.rv} ${styles.stopItem} ${i === JOURNEY.length - 1 ? styles.now : ''}`}>
                <span className={`${styles.dot} ${styles.stopDot}`} aria-hidden="true" />
                <span className={styles.stopYears}>{stop.years}</span>
                <strong className={styles.stopPlace}>{stop.place}</strong>
                <span className={styles.stopRole}>{stop.role}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="ab-phil">
          <div className={`${ui.rv} ${styles.eyebrow} ${styles.eyebrowSpaced}`}>03 · Engineering philosophy</div>
          <h2 id="ab-phil" className={`${ui.rv} ${styles.heading} ${styles.philosophyHeading}`}>How I like to build.</h2>
          {PRINCIPLES.map((principle, i) => (
            <div key={principle.title} className={`${styles.row} ${ui.rv} ${styles.principle}`}>
              <span className={`${styles.num} ${styles.principleNum}`} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className={styles.principleTitle}>{principle.title}</h3>
              <p className={styles.principleText}>{principle.text}</p>
            </div>
          ))}
        </section>
      </main>
    </SiteShell>
  )
}
