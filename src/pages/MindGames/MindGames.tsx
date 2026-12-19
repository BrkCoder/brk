import { useEffect, useState } from 'react'
import { SiteShell } from '../../components/SiteShell/SiteShell.tsx'
import { reducedMotion } from '../../lib/reducedMotion.ts'
import styles from './MindGames.module.css'

/*
 * How long the "arrives in" countdown runs before the riddle opens. This is
 * the export's prototype value; a real weekly release time is still a
 * placeholder ([DAY] at [TIME]) in the design.
 */
const COUNTDOWN_SECONDS = 12

type Stage = 'countdown' | 'think' | 'guess' | 'done'
type Level = 'all' | 'kids' | 'teens' | 'adults'

const LEVEL_LABELS = { kids: 'Kids', teens: 'Teens', adults: 'Adults' } as const

const PAST: { no: string, level: Exclude<Level, 'all'>, origin: string, title: string }[] = [
  { no: '#11', level: 'adults', origin: 'England · Exeter Book', title: 'The thief who ate words' },
  { no: '#10', level: 'adults', origin: 'Iceland · Hervarar saga', title: 'Ten feet, three eyes, one tail' },
  { no: '#09', level: 'adults', origin: 'Ancient Israel · Book of Judges', title: 'Out of the eater' },
  { no: '#08', level: 'teens', origin: 'Traditional', title: 'The more you take' },
  { no: '#07', level: 'teens', origin: 'Sumer · Mesopotamia', title: 'The house of the blind' },
  { no: '#06', level: 'kids', origin: 'England', title: 'Shorter as she stands' },
  { no: '#05', level: 'kids', origin: 'East Africa · Swahili', title: 'The house with no door' },
  { no: '#04', level: 'kids', origin: 'Japan', title: 'The pan nobody eats' },
]

const FILTERS: [Level, string][] = [['all', 'All ages'], ['kids', 'Kids'], ['teens', 'Teens'], ['adults', 'Adults']]

const pad = (n: number) => String(n).padStart(2, '0')

export function MindGames() {
  // With reduced motion, or no countdown, the riddle opens at once.
  const [chosen, setStage] = useState<Stage>(() => (COUNTDOWN_SECONDS > 0 && !reducedMotion().matches ? 'countdown' : 'think'))
  const [left, setLeft] = useState(() => (chosen === 'countdown' ? COUNTDOWN_SECONDS : 0))
  const [hints, setHints] = useState(0)
  const [level, setLevel] = useState<Level>('all')

  // The riddle opens the moment the clock reaches zero.
  const stage: Stage = chosen === 'countdown' && left <= 0 ? 'think' : chosen
  const counting = stage === 'countdown'
  useEffect(() => {
    if (!counting) return
    const timer = setInterval(() => setLeft((previous) => Math.max(0, previous - 1)), 1000)
    return () => clearInterval(timer)
  }, [counting])

  const live = !counting
  const done = stage === 'done'
  const starsLeft = 3 - hints
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24, m = Math.floor(left / 60) % 60, s = left % 60
  const past = PAST.filter((riddle) => level === 'all' || riddle.level === level)
  const svgLabel = !live
    ? 'The coming riddle, blurred until it is released'
    : done
      ? 'Three figures under a sun crossing the sky: a crawling baby in the morning, a walking adult at noon, an elder with a cane in the evening'
      : 'A sun crossing the sky over three unknown figures: four legs in the morning, two at noon, three in the evening'
  const show = (on: boolean) => ({ opacity: on ? 1 : 0 })

  return (
    <SiteShell current="mind-games" footerGap={104} btnClassName={styles.btn}>
      <section className={styles.hero}>
        <h1 className={styles.title}>
          <span className={styles.mask}><span className={styles.up}>Mind</span></span>{' '}
          <span className={styles.mask}><span className={`${styles.up} ${styles.second}`}>games</span></span>
          <span className={`${styles.q} ${styles.accent}`} aria-hidden="true">?</span>
        </h1>
        <p className={`${styles.fade} ${styles.intro}`}>One picture riddle from somewhere in the world, every week. New riddle every [DAY] at [TIME].</p>
      </section>

      <main className={styles.main}>
        <section aria-label="Riddle of the week" className={`${styles.fade} ${styles.riddle}`}>
          <div className={styles.bar}>
            <div className={styles.barStart}>
              <span className={styles.accent}>Riddle of the week</span>
              <span className={styles.number}>#12</span>
              {live && (
                <span className={`${styles.pop} ${styles.tags}`}>
                  <span className={styles.muted}>Ancient Greece</span>
                  <span className={styles.pill}>Teens</span>
                </span>
              )}
            </div>
            <div role="img" aria-label={`${starsLeft} of 3 stars left`} className={styles.stars}>
              {[0, 1, 2].map((i) => (
                <svg
                  key={i}
                  aria-hidden="true"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  className={styles.star}
                  style={{ fill: i < starsLeft ? 'var(--acc)' : 'transparent', stroke: i < starsLeft ? 'var(--acc)' : 'var(--line-dashed)' }}
                >
                  <path d="M12 2.5l2.9 6.2 6.8.8-5 4.6 1.4 6.7L12 17.4l-6.1 3.4 1.4-6.7-5-4.6 6.8-.8z" />
                </svg>
              ))}
            </div>
          </div>

          <div className={styles.stage}>
            <div className={styles.sw} style={{ filter: `blur(${live ? 0 : 18}px) saturate(${live ? 1 : 0.4})`, opacity: live ? 1 : 0.55 }}>
              <svg className={`${live ? styles.draw : ''} ${styles.art}`} viewBox="0 0 900 440" role="img" aria-label={svgLabel}>
                <path className={`${styles.arc} ${styles.horizon}`} d="M110 330 A340 260 0 0 1 790 330" pathLength={1} strokeDasharray="1" />
                <line x1="60" y1="360" x2="840" y2="360" className={styles.ground} />
                <g className={`${styles.in} ${styles.delay1}`}>
                  <circle cx="142" cy="220" r="12" className={styles.stroke3} />
                  <circle cx="450" cy="70" r="20" className={styles.sun} />
                  <circle cx="758" cy="220" r="12" className={`${styles.stroke3} ${styles.mutedStroke}`} />
                </g>
                <g className={`${styles.in} ${styles.delay2} ${styles.labels}`}>
                  <text x="170" y="402">MORNING</text>
                  <text x="450" y="402">NOON</text>
                  <text x="730" y="402">EVENING</text>
                </g>
                <g className={styles.sw} style={show(!done)}>
                  <g className={`${styles.in} ${styles.delay3}`}>
                    <path d="M149 300V360M163 300V360M177 300V360M191 300V360" />
                    <path d="M443 300V360M457 300V360" />
                    <path d="M716 300V360M730 300V360M744 300V360" />
                  </g>
                  <g className={styles.sw} style={show(hints < 3)}>
                    <g className={`${styles.in} ${styles.delay4}`}>
                      <circle cx="170" cy="258" r="24" className={styles.stroke2Dashed} />
                      <circle cx="450" cy="258" r="24" className={styles.stroke2Dashed} />
                      <circle cx="730" cy="258" r="24" className={styles.stroke2Dashed} />
                      <g className={styles.marks}>
                        <text x="170" y="268">?</text>
                        <text x="450" y="268">?</text>
                        <text x="730" y="268">?</text>
                      </g>
                    </g>
                  </g>
                  <path className={`${styles.sw} ${styles.accStroke}`} d="M744 360V292q0 -12 -12 -12" style={show(hints >= 2)} />
                  <g className={`${styles.sw} ${styles.solid}`} style={show(hints >= 3)}>
                    <circle cx="204" cy="284" r="13" />
                    <circle cx="450" cy="250" r="16" />
                    <circle cx="722" cy="262" r="14" />
                  </g>
                </g>
                <text className={`${styles.sw} ${styles.clue}`} x="450" y="150" style={show(hints >= 1 || done)}>one day = one lifetime</text>
                <g className={styles.sw} style={show(done)}>
                  <circle cx="206" cy="304" r="13" className={styles.solid} />
                  <path d="M194 318L150 324M188 320L196 360M180 321L176 360M150 324L140 360M152 324L162 360" />
                  <circle cx="450" cy="236" r="16" className={styles.solid} />
                  <path d="M450 254V312M450 312L436 360M450 312L464 360M450 272L430 300M450 272L470 300" />
                  <circle cx="720" cy="250" r="14" className={styles.solid} />
                  <path d="M723 265L732 316M732 316L720 360M732 316L744 360M726 286L754 300" />
                  <path d="M754 300L758 360" className={styles.accStroke} />
                </g>
              </svg>
            </div>
            <div aria-hidden="true" className={`${styles.sw} ${styles.pixels}`} style={{ opacity: live ? 0 : 1 }} />
            {counting && (
              <div className={styles.countdown}>
                <div className={styles.arrives}><span className={`${styles.tick} ${styles.tickDot}`} />Riddle #12 arrives in</div>
                <div role="timer" aria-label={`Riddle 12 arrives in ${left} seconds`} className={styles.timer}>
                  {`${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`}
                </div>
              </div>
            )}
          </div>

          <div className={styles.panel}>
            {counting && (
              <p className={styles.waiting}>The picture is already here, just out of focus. Come back when the clock runs out, or stay and watch it sharpen.</p>
            )}
            {live && (
              <div className={`${styles.pop} ${styles.live}`}>
                <div className={styles.question}>
                  <h2 className={styles.questionText}>What walks on four legs in the morning, two at noon and three in the evening?</h2>
                  {done && (
                    <p className={`${styles.pop} ${styles.answer}`} aria-live="polite">
                      <span className={styles.answerLabel}>{`Answer · solved with ${starsLeft} of 3 stars`}</span>
                      A human. We crawl on all fours as babies, walk upright as adults and lean on a cane in old age.
                    </p>
                  )}
                </div>
                <div className={styles.actions}>
                  {!done && hints < 3 && (
                    <button type="button" className={`${styles.btn} ${styles.action} ${styles.secondary}`} onClick={() => setHints(Math.min(3, hints + 1))}>
                      {`Use hint ${hints + 1} of 3 · costs 1 star`}
                    </button>
                  )}
                  {stage === 'think' && (
                    <button type="button" className={`${styles.btn} ${styles.action} ${styles.primary}`} onClick={() => setStage('guess')}>I have a guess</button>
                  )}
                  {stage === 'guess' && (
                    <button type="button" className={`${styles.btn} ${styles.pop} ${styles.action} ${styles.primary}`} onClick={() => setStage('done')}>Reveal the answer</button>
                  )}
                  {done && (
                    <button type="button" className={`${styles.btn} ${styles.action} ${styles.secondary}`} onClick={() => { setStage('think'); setHints(0) }}>Play again</button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="mg-archive" className={styles.archive}>
          <div className={styles.archiveHead}>
            <h2 id="mg-archive" className={styles.archiveTitle}>Past riddles</h2>
            <div role="group" aria-label="Filter by age" className={styles.filters}>
              {FILTERS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`${styles.btn} ${styles.filter} ${level === id ? styles.filterOn : ''}`}
                  aria-pressed={level === id}
                  onClick={() => setLevel(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.grid}>
            {past.map((riddle) => (
              <a key={riddle.no} href="#" className={`${styles.card} ${styles.past}`}>
                <div className={styles.thumb}>
                  <span className={styles.thumbNumber}>{riddle.no}</span>
                  <span className={styles.thumbLabel}>[infographic thumbnail]</span>
                </div>
                <div className={styles.pastBody}>
                  <div className={styles.pastMeta}>
                    <span>{riddle.origin}</span>
                    <span className={`${styles.pill} ${styles.level}`}>{LEVEL_LABELS[riddle.level]}</span>
                  </div>
                  <h3 className={styles.pastTitle}>{riddle.title}</h3>
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
