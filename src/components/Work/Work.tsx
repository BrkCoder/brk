import type { ReactNode } from 'react'
import shotCrewVote from '../../assets/holy-grill/crew-vote.webp'
import shotEvent from '../../assets/holy-grill/event.webp'
import shotHome from '../../assets/holy-grill/home.webp'
import shotPlanner from '../../assets/holy-grill/planner.webp'
import ui from '../../styles/ui.module.css'
import styles from './Work.module.css'

/** Screens of The Holy Grill, 420x909 each. */
const SHOTS = [
  { src: shotHome, alt: 'The Holy Grill home screen, with an invitation to a rooftop ribs night' },
  { src: shotEvent, alt: 'A gathering’s screen with RSVP counts, a pinned update and the menu' },
  { src: shotPlanner, alt: 'The Grill Planner, listing cuts of meat and the total to buy' },
  { src: shotCrewVote, alt: 'A crew vote with a countdown and thumbs up and down on ideas' },
]

const FACTS = [
  { value: '3', label: 'languages' },
  { value: '171', label: 'unit test files' },
  { value: '78', label: 'end-to-end specs' },
]

/**
 * The lead project, shown full-width above the cards. It is not in the design
 * export, hence the data attribute: the visual comparison sets it aside.
 */
function FeaturedProject() {
  return (
    <article data-not-in-design="" className={`${ui.rv} ${styles.card} ${styles.featured}`}>
      <div className={styles.shots}>
        {SHOTS.map(({ src, alt }) => (
          <img key={src} className={styles.shot} src={src} alt={alt} width={420} height={909} loading="lazy" decoding="async" />
        ))}
      </div>
      <div className={`${styles.body} ${styles.featuredBody}`}>
        <div className={styles.meta}><span className={ui.acc}>Featured</span> · Full stack · PWA</div>
        <h3 className={`${styles.name} ${styles.featuredName}`}>The Holy Grill</h3>
        <p className={styles.description}>The BBQ night planner for you and your crew. Invite friends, build the menu, work out the meat and split the bill, all from one link on your phone.</p>
        <p className={styles.description}>Installable, offline-ready and synced live, in English, Hebrew (right-to-left) and Russian. Postgres row-level security checks every read and write.</p>
        <ul className={styles.facts}>
          {FACTS.map(({ value, label }) => (
            <li key={label}>
              <div className={styles.factValue}>{value}</div>
              <div className={styles.factLabel}>{label}</div>
            </li>
          ))}
        </ul>
        <div className={styles.meta}>Next.js 16 · React 19 · TypeScript · Supabase · PWA</div>
        <div className={styles.links}>
          <a href="https://holly-grill.vercel.app/demo" className={`${ui.btn} ${styles.demo}`}>Try the live demo ↗</a>
          <a href="https://holly-grill.vercel.app" className={`${ui.lnk} ${styles.link}`}>Open the app ↗</a>
        </div>
      </div>
    </article>
  )
}

interface Project {
  meta: string
  title: string
  description: string
  tags: string
  art: ReactNode
  links: { label: string; href: string }[]
}

/** Four of the ngx-spinners loaders, drawn in CSS. */
function SpinnersArt() {
  return (
    <div aria-hidden="true" className={`${styles.art} ${styles.spinners}`}>
      <span className={`${styles.spin} ${styles.ring}`} />
      <span className={styles.dots}>
        <span className={`${ui.pulse} ${styles.dot}`} />
        <span className={`${ui.pulse} ${styles.dot}`} />
        <span className={`${ui.pulse} ${styles.dot}`} />
      </span>
      <span className={`${styles.spin} ${styles.square}`} />
      <span className={`${ui.pulse} ${styles.halo}`} />
    </div>
  )
}

/** A bar chart. The bar heights and colours are in the stylesheet. */
function BarsArt() {
  return (
    <div aria-hidden="true" className={`${styles.art} ${styles.bars}`}>
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  )
}

/** Five steps cut to three. */
function StepsArt() {
  return (
    <div aria-hidden="true" className={`${styles.art} ${styles.flow}`}>
      <div className={styles.steps}>
        <span className={`${styles.step} ${styles.kept}`}>1</span>
        <span className={`${styles.step} ${styles.cut}`}>2</span>
        <span className={`${styles.step} ${styles.kept}`}>3</span>
        <span className={`${styles.step} ${styles.cut}`}>4</span>
        <span className={`${styles.step} ${styles.kept}`}>5</span>
      </div>
      <div className={styles.saving}>−40%</div>
    </div>
  )
}

const PROJECTS: Project[] = [
  {
    meta: '01 · Open source · MIT',
    title: 'ngx-spinners',
    description: 'An Angular library of 22 drop-in loading components on npm. One module import, then one tag per loader.',
    tags: 'TypeScript · Angular · npm',
    art: <SpinnersArt />,
    links: [
      { label: 'Source ↗', href: 'https://github.com/BrkCoder/ngx-spinners' },
      { label: 'Live demo ↗', href: 'https://stackblitz.com/edit/ngx-spinners-example' },
      { label: 'npm ↗', href: 'https://www.npmjs.com/package/ngx-spinners' },
    ],
  },
  {
    meta: '02 · Full stack · Data viz',
    title: 'Open Government Data',
    description: 'Implemented two REST endpoints to serve transportation trends and camera records from JSON datasets to a React visualization app.',
    tags: 'Node.js · Express · React',
    art: <BarsArt />,
    links: [
      { label: 'Source ↗', href: 'https://github.com/BrkCoder/Open-Goverment-Data' },
      { label: 'API routes ↗', href: 'https://github.com/BrkCoder/Open-Goverment-Data/blob/master/server/api.js' },
    ],
  },
  {
    meta: '03 · Product UX · Solitics',
    title: 'Report flow, reworked',
    description: 'Direct report selection and integrated date filtering cut report generation from five steps to three — 40% fewer user actions.',
    tags: 'Angular · React · Node.js',
    art: <StepsArt />,
    links: [],
  },
]

export function Work() {
  return (
    <section id="work" className={styles.work}>
      <div className={`${ui.rv} ${styles.head}`}>
        <h2 className={styles.title}>Selected work</h2>
        <a href="https://github.com/BrkCoder" className={`${ui.lnk} ${styles.all}`}>All repos on GitHub →</a>
      </div>
      <div className={styles.grid}>
        <FeaturedProject />
        {PROJECTS.map(({ meta, title, description, tags, art, links }) => (
          <article key={title} className={`${ui.rv} ${styles.card}`}>
            {art}
            <div className={styles.body}>
              <div className={styles.meta}>{meta}</div>
              <h3 className={styles.name}>{title}</h3>
              <p className={styles.description}>{description}</p>
              <div className={styles.meta}>{tags}</div>
              {links.length > 0 && (
                <div className={styles.links}>
                  {links.map(({ label, href }) => (
                    <a key={href} href={href} className={`${ui.lnk} ${styles.link}`}>{label}</a>
                  ))}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
