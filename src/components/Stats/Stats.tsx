import { useCountUp } from '../../hooks/useCountUp.ts'
import styles from './Stats.module.css'

/** Headline numbers from the CV. Each counts up from zero; the suffix stays put. */
const STATS = [
  { value: 12, suffix: '+', label: 'years building web applications' },
  { value: 40, suffix: '%', label: 'fewer steps to generate a report' },
  { value: 30, suffix: '%', label: 'less load time on a key screen' },
  { value: 20, label: 'reusable UI components built' },
]

export function Stats() {
  const progress = useCountUp()

  return (
    <section aria-label="In numbers" className={styles.stats}>
      {STATS.map(({ value, suffix, label }) => (
        <div key={label} className={styles.stat}>
          <div className={styles.value}>{Math.round(value * progress)}{suffix}</div>
          <div className={styles.label}>{label}</div>
        </div>
      ))}
    </section>
  )
}
