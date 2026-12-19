import type { ReactNode } from 'react'
import ui from '../../styles/ui.module.css'
import styles from './Work.module.css'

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
    description: 'Turns Israeli public datasets into visualizations — a React front end on a Python API, with CircleCI and Codacy keeping quality in check.',
    tags: 'React · Python · CI/CD',
    art: <BarsArt />,
    links: [{ label: 'Source ↗', href: 'https://github.com/BrkCoder/Open-Goverment-Data' }],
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
