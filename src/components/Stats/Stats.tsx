import { useCountUp } from '../../hooks/useCountUp.ts'
import styles from './Stats.module.css'

const STATS = [
  { value: 99, label: 'public GitHub repositories', counts: true },
  { value: 22, label: 'Angular loaders published on npm', counts: true },
  { value: 2, label: 'merged open-source PRs', counts: true },
  // A year, not a quantity: it stays put.
  { value: 2020, label: 'Arctic Code Vault contributor', counts: false },
]

export function Stats() {
  const progress = useCountUp()

  return (
    <section aria-label="In numbers" className={styles.stats}>
      {STATS.map(({ value, label, counts }) => (
        <div key={label} className={styles.stat}>
          <div className={styles.value}>{counts ? Math.round(value * progress) : value}</div>
          <div className={styles.label}>{label}</div>
        </div>
      ))}
    </section>
  )
}
