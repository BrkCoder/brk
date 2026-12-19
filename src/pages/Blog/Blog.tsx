import { SiteShell } from '../../components/SiteShell/SiteShell.tsx'
import ui from '../../styles/ui.module.css'
import styles from './Blog.module.css'

/* Placeholder posts, as the design has them. */
const POSTS = [
  { date: '[DATE]', title: '[Post title]', meta: '[TOPIC] · [X] min' },
  { date: '[DATE]', title: '[Post title]', meta: '[TOPIC] · [X] min' },
  { date: '[DATE]', title: '[Post title]', meta: '[TOPIC] · [X] min' },
]

export function Blog() {
  return (
    <SiteShell current="blog" footerGap={96}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          <span className={styles.mask}><span className={styles.up}>Blog<span className={ui.acc}>.</span></span></span>
        </h1>
        <p className={`${styles.fade} ${styles.intro}`}>Notes on Angular, React, TypeScript and building data-heavy product UIs.</p>
      </section>

      <main className={styles.main}>
        <a href="#" className={`${styles.card} ${styles.fade} ${styles.latest}`}>
          <div className={styles.latestText}>
            <div className={styles.latestMeta}>
              <span className={styles.latestTag}>Latest</span>
              <span className={styles.muted}>[DATE] · [X] min read · [TOPIC]</span>
            </div>
            <h2 className={styles.latestTitle}>[Title of your latest post]</h2>
            <p className={styles.latestSummary}>[One or two sentences that say what the post covers and why it is worth reading.]</p>
          </div>
          <span className={`${styles.arr} ${styles.latestArrow}`} aria-hidden="true">→</span>
        </a>

        <h2 className={`${ui.rv} ${styles.listTitle}`}>All posts</h2>

        {POSTS.map((post, i) => (
          <a key={i} href="#" className={`${styles.row} ${ui.rv} ${styles.post}`}>
            <span className={styles.postDate}>{post.date}</span>
            <span className={styles.postTitle}>{post.title}</span>
            <span className={styles.postMeta}>{post.meta}</span>
            <span className={`${styles.arr} ${styles.postArrow}`} aria-hidden="true">→</span>
          </a>
        ))}
      </main>
    </SiteShell>
  )
}
