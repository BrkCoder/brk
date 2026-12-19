import { Fragment } from 'react'
import ui from '../../styles/ui.module.css'
import styles from './Stack.module.css'

const MARQUEE = ['Angular', 'React', 'TypeScript', 'RxJS', 'NgRx', 'Node.js', 'Playwright']

const GROUPS = [
  { title: 'Frontend', items: 'Angular, React, TypeScript, RxJS, NgRx, HTML/CSS, SCSS' },
  { title: 'Backend', items: 'Node.js, C#/.NET, Python, REST APIs, Shopify GraphQL' },
  { title: 'Tooling', items: 'Git, npm, Playwright, Jest, Cypress, CircleCI, Codacy' },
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
