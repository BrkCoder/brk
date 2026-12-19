import ui from '../../styles/ui.module.css'
import styles from './Experience.module.css'

const ROLES = [
  {
    years: '2025 — now',
    company: 'Keyzar Jewelry',
    position: 'Lead Frontend Developer',
    summary: 'Co-launched a Shopify-integrated luxury storefront within a year on a three-engineer team — React 19, TypeScript, React Router 7, Shopify GraphQL. Ring and diamond configuration, wishlists, cart and checkout state; a staged-history approach to iOS/WebKit back/forward navigation; wider Playwright coverage of key shopping flows.',
    current: true,
  },
  {
    years: '2022 — 2025',
    company: 'Solitics',
    position: 'Lead Frontend Developer',
    summary: 'Cut report generation from 5 steps to 3 (40% fewer user steps). Built Angular and React apps on a Node.js stack, and added automated tests and CI/CD quality checks.',
  },
  {
    years: '2020 — 2022',
    company: 'Varonis',
    position: 'Senior Frontend Developer',
    summary: 'Reduced the loading time of a key screen by 30%, added 50 automated tests, and built reusable Angular and React components on C# services.',
  },
  {
    years: '2016 — 2020',
    company: 'mPrest Systems',
    position: 'Frontend Developer',
    summary: 'Built 20 reusable UI components adopted across 3 modules and real-time orchestration interfaces on .NET services. Mentored 2 developers.',
  },
  {
    years: '2014 — 2016',
    company: 'Kerensen Consulting',
    position: 'Junior Full Stack Developer',
    summary: 'Built responsive web interfaces with AngularJS and Java. The company was later acquired by Salesforce.',
  },
  {
    years: '2010 — 2014',
    company: 'Ben-Gurion University',
    position: 'Education',
    summary: 'B.Sc. in Computer Science, Ben-Gurion University of the Negev.',
  },
]

export function Experience() {
  return (
    <section id="experience" className={styles.experience}>
      <h2 className={`${ui.rv} ${styles.title}`}>Experience</h2>
      {ROLES.map(({ years, company, position, summary, current }) => (
        <div key={years} className={`${ui.rv} ${styles.row}`}>
          <div className={current ? `${styles.years} ${styles.current}` : styles.years}>{years}</div>
          <div className={styles.role}>
            <h3 className={styles.company}>{company}</h3>
            <div className={styles.position}>{position}</div>
          </div>
          <p className={styles.summary}>{summary}</p>
        </div>
      ))}
    </section>
  )
}
