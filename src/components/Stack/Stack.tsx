import { Fragment } from 'react'
import ui from '../../styles/ui.module.css'
import styles from './Stack.module.css'

const MARQUEE = ['React', 'TypeScript', 'Next.js', 'Node.js', 'Python', 'PostgreSQL', 'Playwright']

/** The CV's technical skills, group by group. */
const GROUPS = [
  { title: 'Frontend', items: 'React 19, TypeScript, JavaScript, Next.js 16, Angular, Redux, Zustand, Tailwind CSS' },
  { title: 'Backend and APIs', items: 'Node.js, Express, Fastify, Python, FastAPI, C#/.NET, Java, REST APIs, GraphQL' },
  { title: 'Data and messaging', items: 'PostgreSQL, Supabase, Drizzle ORM, SQL Server, MongoDB, Kafka, RabbitMQ' },
  { title: 'Architecture', items: 'Event-driven microservices, transactional outbox, typed repositories, offline queues' },
  { title: 'Mobile web', items: 'Progressive web apps (PWAs), service workers, IndexedDB, Web Push, WebSockets' },
  { title: 'Testing', items: 'Playwright, Vitest, axe-core, Jest, Cypress, database access tests' },
  { title: 'Delivery', items: 'GitHub Actions, CI/CD, Docker, Kubernetes, Azure, Vercel' },
  { title: 'AI tools', items: 'Claude Code, Conductor, Superset, Ollama' },
]

export function Stack() {
  return (
    <section id="stack" className={styles.stack}>
      <div aria-hidden="true" className={styles.marquee}>
        {/* The list runs twice so the track can loop at -50% without a seam. */}
        <div className={styles.track}>
          {[0, 1].map((copy) =>
            MARQUEE.map((name) => (
              <Fragment key={`${copy}-${name}`}>
                <span>{name}</span>
                <span className={ui.acc}>✳</span>
              </Fragment>
            )),
          )}
        </div>
      </div>
      <div className={styles.groups}>
        {GROUPS.map(({ title, items }) => (
          <div key={title} className={ui.rv}>
            <h3 className={styles.groupTitle}>{title}</h3>
            <p className={styles.groupItems}>{items}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
