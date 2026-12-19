import { useDotField } from '../../hooks/useDotField.ts'
import ui from '../../styles/ui.module.css'
import styles from './Hero.module.css'

export function Hero() {
  const canvasRef = useDotField()

  return (
    <section className={styles.hero}>
      <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} />
      <div className={`${styles.fade} ${styles.status}`}>
        <span className={`${ui.pulse} ${styles.statusDot}`} />
        <span>Israel · UTC+2 · open to UK/EU relocation</span>
      </div>
      <h1 className={styles.name}>
        <span className={styles.mask}><span className={styles.up}>Bari</span></span>{' '}
        <span className={styles.mask}><span className={`${styles.up} ${styles.second}`}>Barak</span></span>{' '}
        <span className={styles.mask}><span className={`${styles.up} ${styles.third}`}>Inbal<span className={ui.acc}>.</span></span></span>
      </h1>
      <div className={`${styles.fade} ${styles.intro}`}>
        <p className={styles.lead}>
          {/* \u2060 is a zero-width word joiner: it stops the line breaking inside "real-time". */}
          {'Full-stack engineer with 12+ years building web applications for SaaS, commerce and real-\u2060time monitoring with '}<strong>React, TypeScript, Node.js and Python</strong>.
        </p>
        <div className={styles.actions}>
          <a href="mailto:baribarakinbal@gmail.com" className={`${ui.btn} ${styles.cta} ${styles.primary}`}>Get in touch</a>
          <a href="/Bari_Inbal_Full_Stack_CV.pdf" download className={`${ui.btn} ${styles.cta} ${styles.secondary}`}>Download CV</a>
        </div>
      </div>
    </section>
  )
}
