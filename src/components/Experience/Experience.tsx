import ui from '../../styles/ui.module.css'
import styles from './Experience.module.css'

/** Roles, newest first, worded as in the CV. The first one's dates take the accent colour. */
const ROLES = [
  {
    years: '2026',
    company: 'Keyzar Jewelry',
    position: 'Lead Full-Stack Developer',
    summary: 'Helped a three-engineer team launch a Shopify storefront within a year. Built product configuration, wishlist, cart and checkout features with React 19, TypeScript, React Router 7 and Shopify GraphQL. Fixed Back and Forward navigation in iOS WebKit and expanded Playwright regression tests. Used Claude Code and Conductor to coordinate debugging, refactoring and code review across AI agents. Automated checks and recovery steps for failed tasks.',
  },
  {
    years: '2025 — 2026',
    company: 'Chargeflow',
    position: 'Lead Full-Stack Developer',
    summary: 'Built tools for merchants to review evidence, track chargebacks and monitor revenue recovery. Integrated dispute intake and submission services and tested workflows with product and engineering.',
  },
  {
    years: '2022 — 2025',
    company: 'Solitics',
    position: 'Lead Full-Stack Developer',
    summary: 'Contributed backend code to a production customer engagement platform that used Kafka and RabbitMQ. Integrated React and Angular features with Node.js and C# APIs. Cut report generation from five user actions to three (40% fewer steps) by combining report selection and date filtering. Added automated tests and CI/CD checks for client features.',
  },
  {
    years: '2020 — 2022',
    company: 'Varonis',
    position: 'Senior Full-Stack Developer',
    summary: 'Reduced load time by 30% on a key application screen. Built reusable React and Angular interfaces connected to C# services and wrote regression tests for critical workflows.',
  },
  {
    years: '2016 — 2020',
    company: 'mPrest Systems',
    position: 'Mid-Full-Stack Developer',
    summary: 'Contributed backend changes to a real-time orchestration platform in production. Built React and Angular monitoring and control interfaces connected to C#/.NET services. Created 20 reusable UI components adopted across three modules and mentored two developers through code reviews and hands-on support.',
  },
  {
    years: '2014 — 2016',
    company: 'Kerensen Consulting',
    position: 'Junior Full-Stack Developer',
    summary: 'Built AngularJS interfaces, integrated Java APIs and contributed to full-stack features and fixes.',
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
      {ROLES.map(({ years, company, position, summary }, index) => (
        <div key={company} className={`${ui.rv} ${styles.row}`}>
          <div className={index === 0 ? `${styles.years} ${styles.latest}` : styles.years}>{years}</div>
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
