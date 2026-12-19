import { useState } from 'react'
import avatar from '../../assets/about/avatar.jpg'
import photo from '../../assets/about/photo.jpg'
import { SiteShell } from '../../components/SiteShell/SiteShell.tsx'
import { isBuilt } from '../../lib/drafts.ts'
import ui from '../../styles/ui.module.css'
import styles from './About.module.css'
import { useFaceLens } from './useFaceLens.ts'
import { usePaint } from './usePaint.ts'

const DOMAINS = ['E-commerce', 'SaaS', 'Cybersecurity', 'Real-time systems']

const CHAPTERS = [
  { href: '#origin', label: '01 Origin story' },
  { href: '#passion', label: '02 Passion' },
  { href: '#philosophy', label: '03 Engineering philosophy' },
  { href: '#interests', label: '04 Intellectual interests' },
]

const STOPS = ['Childhood', 'High school', 'Service and university', 'Looking back']

const RULES = [
  'Simplicity over complexity.',
  'Build for humans. Design for change.',
  'Measure first. Optimise second.',
  'Own the outcome, from UI to infrastructure.',
  'Automate the repetitive. Focus on the meaningful.',
  'AI accelerates my work. Engineering judgement guides it.',
]

const TOPICS = [['Riddles and puzzles', '?'], ['Mathematics', '∑'], ['Science', 'λ']]

/*
 * The Holy Grill card leads to its page on Beyond code, and the riddles link to
 * Mind games. While those pages are drafts left out of the build, the card
 * leads to the project on Home's Work section instead, and the riddles link is
 * not shown.
 */
const HOLY_GRILL_HREF = isBuilt('beyond-code') ? '/beyond-code/' : '/#work'
const SHOW_RIDDLES_LINK = isBuilt('mind-games')

export function About() {
  const [avatarOn, setAvatarOn] = useState(false)
  const [stop, setStop] = useState(0)
  const [topic, setTopic] = useState(0)
  const faceRef = useFaceLens(avatarOn)
  const paintRef = usePaint()

  return (
    <SiteShell
      current="about"
      footerGap={104}
      btnClassName={styles.btn}
      lineHeight={1.6}
      top={<div className={styles.prog} aria-hidden="true" />}
    >
      <section className={styles.hero}>
        <div className={`${styles.fade} ${styles.kicker}`}>About me</div>
        <h1 className={styles.title}>
          <span className={styles.mask}><span className={styles.up}>Hey,</span></span>{' '}
          <span className={styles.mask}><span className={`${styles.up} ${styles.upSecond}`}>I’m</span></span>{' '}
          <span className={styles.mask}><span className={`${styles.up} ${styles.upThird}`}>Bari<span className={ui.acc}>.</span></span></span>
        </h1>
      </section>

      <main className={styles.main}>
        <section aria-label="Introduction" className={styles.intro}>
          <div className={`${styles.fade} ${styles.introTop}`}>
            <div className={styles.faceColumn}>
              <div ref={faceRef} className={styles.face}>
                <img src={photo} alt="Bari Barak Inbal, photographed at a restaurant table" className={styles.faceImage} />
                <img src={avatar} alt="" aria-hidden="true" className={`${styles.faceImage} ${styles.faceAvatar}`} />
                <div aria-hidden="true" className={styles.lens} />
                <div className={`${styles.scan} ${styles.scanLine}`} aria-hidden="true" />
                <div aria-hidden="true" className={styles.faceTag}>{avatarOn ? 'avatar · brkcoder' : 'real me · scanning'}</div>
              </div>
              <div className={styles.faceControls}>
                <button type="button" className={`${styles.btn} ${styles.faceButton}`} aria-pressed={avatarOn} onClick={() => setAvatarOn((on) => !on)}>
                  {avatarOn ? 'Show the real me' : 'Show my avatar'}
                </button>
                <span className={styles.faceHint}>or move your cursor over me</span>
              </div>
            </div>
            <div className={styles.introText}>
              <p className={styles.introLead}>I’m a Full-Stack Software Engineer based in Israel, with over 12 years of experience building digital products across e-commerce, SaaS, cybersecurity and real-time systems.</p>
              <ul aria-label="Domains" className={styles.domains}>
                <li className={styles.years}>12+ years</li>
                {DOMAINS.map((domain) => <li key={domain} className={styles.domain}>{domain}</li>)}
              </ul>
            </div>
          </div>
          <div className={styles.facets}>
            <div className={`${ui.rv} ${styles.facet}`}><h2 className={styles.facetTitle}>The journey</h2><p className={styles.facetText}>My journey in software engineering has taken me from real-time systems and backend development to leading frontend development and building modern full-stack applications.</p></div>
            <div className={`${ui.rv} ${styles.facet}`}><h2 className={styles.facetTitle}>The craft</h2><p className={styles.facetText}>I specialise in <strong className={styles.craftStack}>React, TypeScript and Node.js</strong>, with a growing interest in distributed systems, microservices and AI-assisted engineering. I enjoy understanding how things work under the hood as much as crafting intuitive user experiences.</p></div>
            <div className={`${ui.rv} ${styles.facet}`}><h2 className={styles.facetTitle}>The drive</h2><p className={styles.facetText}>I’m passionate about taking ideas from concept to production, owning the entire development lifecycle, exploring new technologies and turning complex problems into simple, practical solutions.</p></div>
          </div>
          <a href={HOLY_GRILL_HREF} className={`${styles.card} ${ui.rv} ${styles.project}`}>
            <p className={styles.projectText}>One of my favourite personal projects is <strong className={styles.projectName}>The Holy Grill</strong>, a full-stack application that brings together my love of technology, food and spending time with friends.</p>
            <span className={`${styles.num} ${styles.projectArrow}`} aria-hidden="true">→</span>
          </a>
          <nav aria-label="Chapters" className={`${ui.rv} ${styles.chapters}`}>
            {CHAPTERS.map((chapter) => <a key={chapter.href} href={chapter.href} className={`${styles.btn} ${styles.chapter}`}>{chapter.label}</a>)}
          </nav>
        </section>

        <section id="origin" aria-labelledby="ab-origin">
          <div className={`${ui.rv} ${styles.eyebrow}`}>01 · My origin story</div>
          <h2 id="ab-origin" className={`${ui.rv} ${styles.heading} ${styles.originHeading}`}>It started with a keyboard.</h2>
          <div role="tablist" aria-label="Chapters of the origin story" className={`${ui.rv} ${styles.stops}`}>
            {STOPS.map((label, i) => (
              <button key={label} type="button" role="tab" aria-selected={stop === i} className={`${styles.btn} ${styles.stop} ${stop === i ? styles.on : ''}`} onClick={() => setStop(i)}>
                <span className={styles.stopNo}>{'0' + (i + 1)}</span>{label}
              </button>
            ))}
          </div>
          <div className={`${ui.rv} ${styles.stage}`}>
            {stop === 0 && (
              <div className={`${styles.pop} ${styles.scene}`}>
                <p className={styles.sceneText}>For as long as I can remember, I’ve been fascinated by computers. Whether it was playing computer games or writing my first lines of code in <strong className={styles.strong}>BASIC</strong> and <strong className={styles.strong}>Pascal</strong>, there was always something magical about technology. From an early age, I had a natural curiosity about computers, science and electronics.</p>
                <div aria-hidden="true" className={styles.basic}><div><span className={styles.lineNo}>10</span> PRINT "HELLO, WORLD"</div><div><span className={styles.lineNo}>20</span> GOTO 10</div><div className={ui.acc}>RUN<span className={styles.blink}>█</span></div></div>
              </div>
            )}
            {stop === 1 && (
              <div className={`${styles.pop} ${styles.scene}`}>
                <div className={styles.sceneColumn}><p className={styles.sceneParagraph}>During high school, I was introduced to <strong className={styles.strong}>Java</strong> and <strong className={styles.strong}>C</strong> for the first time, alongside the fundamental principles of algorithms and computational thinking. I chose to pursue advanced studies in three subjects I genuinely loved — Mathematics, Physics and Computer Science.</p><p className={styles.sceneParagraph}>Outside the classroom, I spent my free time playing computer games with friends, watching TV, reading books and occasionally playing football or basketball.</p></div>
                <div aria-hidden="true" className={styles.subjects}><div className={styles.subject}><div className={styles.subjectGlyph}>∑</div>Maths</div><div className={styles.subject}><div className={`${styles.subjectGlyph} ${styles.subjectGlyphAccent}`}>λ</div>Physics</div><div className={styles.subject}><div className={styles.subjectGlyph}>{'{ }'}</div>CS</div></div>
              </div>
            )}
            {stop === 2 && (
              <div className={`${styles.pop} ${styles.scene}`}>
                <p className={styles.sceneText}>After graduating from high school and completing three meaningful years of military service, I set out to fulfil a childhood dream — studying Computer Science at <strong className={styles.strong}>Ben-Gurion University of the Negev</strong>.</p>
                <ol aria-hidden="true" className={styles.path}><li className={styles.pathStep}><span className={styles.pathDot} />High school</li><li className={`${styles.pathStep} ${styles.pathNext}`}><span className={styles.pathDot} />Three years of service</li><li className={`${styles.pathStep} ${styles.pathNext} ${styles.pathHere}`}><span className={styles.pathDot} />Computer Science at BGU</li></ol>
              </div>
            )}
            {stop === 3 && (
              <div className={`${styles.pop} ${styles.scene}`}>
                <p className={styles.sceneText}>Looking back, my university years were among the most fascinating and intellectually rewarding periods of my life. They were filled with challenges, discoveries and endless opportunities to learn, with never a dull moment.</p>
                <div aria-hidden="true" className={styles.outline}>never a dull moment<span className={styles.outlineDot}>.</span></div>
              </div>
            )}
          </div>
        </section>

        <section id="passion" aria-labelledby="ab-passion" className={`${ui.rv} ${styles.passion}`}>
          <canvas ref={paintRef} aria-hidden="true" className={styles.paint} />
          <div aria-hidden="true" className={styles.paintHint}>move your cursor · make something</div>
          <div className={`${styles.passionLayer} ${styles.passionEyebrow}`}>02 · My passion</div>
          <h2 id="ab-passion" className={`${styles.passionLayer} ${styles.passionHeading}`}>Programming is a form of art<span className={ui.acc}>.</span></h2>
          <div className={`${styles.passionLayer} ${styles.passionText}`}>
            <p className={styles.sceneParagraph}>From the very beginning, I’ve always felt that programming is a form of art. It goes far beyond learning a set of computer commands. It’s a vast, dynamic space for creativity, where imagination can take shape and ideas can become reality.</p>
            <p className={styles.sceneParagraph}>What excites me most about programming is the freedom to create. With nothing more than a computer, knowledge and imagination, you can bring countless ideas to life and turn even the most ambitious dreams into working software.</p>
          </div>
        </section>

        <section id="philosophy" aria-labelledby="ab-phil">
          <div className={`${ui.rv} ${styles.eyebrow}`}>03 · My engineering philosophy</div>
          <h2 id="ab-phil" className={`${ui.rv} ${styles.heading} ${styles.rulesHeading}`}>Six rules I build by.</h2>
          <ol className={styles.rules}>
            {RULES.map((rule, i) => (
              <li key={rule} className={`${styles.card} ${ui.rv} ${styles.rule}`}><span className={`${styles.num} ${styles.ruleNo}`} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><span className={styles.ruleText}>{rule}</span></li>
            ))}
          </ol>
        </section>

        <section id="interests" aria-labelledby="ab-int">
          <div className={`${ui.rv} ${styles.eyebrow}`}>04 · My intellectual interests</div>
          <h2 id="ab-int" className={`${ui.rv} ${styles.heading} ${styles.interestsHeading}`}>Chasing the “Aha!” moment.</h2>
          <p className={`${ui.rv} ${styles.interestsIntro}`}>I’ve always been drawn to things that challenge the way I think. There’s something deeply satisfying about facing a problem that initially seems impossible, gradually uncovering its hidden structure and eventually experiencing that wonderful <em>“Aha!”</em> moment.</p>
          <div role="tablist" aria-label="Interests" className={`${ui.rv} ${styles.topics}`}>
            {TOPICS.map(([label, glyph], i) => (
              <button key={label} type="button" role="tab" aria-selected={topic === i} className={`${styles.btn} ${styles.topic} ${topic === i ? styles.on : ''}`} onClick={() => setTopic(i)}>
                <span className={styles.topicLabel}>{label}</span><span aria-hidden="true" className={styles.topicGlyph}>{glyph}</span>
              </button>
            ))}
          </div>
          <div className={`${ui.rv} ${styles.topicStage}`}>
            {topic === 0 && (
              <div className={`${styles.pop} ${styles.riddles}`}>
                <p className={styles.topicText}><strong className={styles.strong}>Riddles and puzzles</strong> are among my favourite intellectual playgrounds. I particularly enjoy logical riddles that require deduction, mathematical puzzles that reveal unexpected relationships, pattern recognition challenges and algorithmic problems that push me to find more elegant and efficient solutions. Sometimes, even after finding the answer, I keep looking for a better way to get there.</p>
                {SHOW_RIDDLES_LINK && <a href="/mind-games/" className={`${styles.btn} ${styles.riddlesLink}`}>Try one of my riddles →</a>}
              </div>
            )}
            {topic === 1 && (
              <p className={`${styles.pop} ${styles.topicText}`}><strong className={styles.strong}>Mathematics</strong> has always held a special place in my heart. I’m fascinated by the elegance of abstract mathematics, number theory and mathematical proofs, alongside the practical power of mathematical modelling in solving real-world problems. I particularly enjoy formal logic, algorithms, optimisation and the intersection between mathematics and computer science.</p>
            )}
            {topic === 2 && (
              <div className={`${styles.pop} ${styles.science}`}>
                <p className={`${styles.topicText} ${styles.scienceText}`}>My curiosity also extends into the world of <strong className={styles.strong}>science</strong>. I’m fascinated by fundamental laws, abstract theories and the underlying mechanisms that govern our universe. I enjoy questioning assumptions, exploring hypotheses, experimenting with ideas and discovering hidden connections between seemingly unrelated phenomena.</p>
                <svg aria-hidden="true" width="150" height="150" viewBox="0 0 120 120" className={styles.atom}><ellipse cx="60" cy="60" rx="52" ry="20" /><ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(60 60 60)" /><ellipse cx="60" cy="60" rx="52" ry="20" transform="rotate(120 60 60)" /><circle cx="60" cy="60" r="7" className={styles.nucleus} /><g className={styles.orbit}><circle cx="112" cy="60" r="5" className={styles.electron} /></g></svg>
              </div>
            )}
          </div>
          <p className={`${ui.rv} ${styles.interestsText}`}>What connects all these interests is an endless desire to understand how and why things work. I love approaching problems from different perspectives, challenging conventional thinking and finding simplicity within complexity.</p>
          <p className={`${ui.rv} ${styles.interestsLine}`}>For me, the most exciting part of discovering an answer is discovering the next question<span className={ui.acc}>.</span></p>
        </section>

        <section aria-label="Closing" className={styles.closing}>
          <p className={`${ui.rv} ${styles.closingText}`}>That childhood curiosity is still very much alive today. It’s what drives me to explore new technologies, solve complex problems and keep growing as a software engineer.</p>
          <p className={`${ui.rv} ${styles.closingLine}`}>Once a curious kid behind a keyboard, always a curious engineer at heart<span className={ui.acc}>.</span></p>
          <a href="mailto:baribarakinbal@gmail.com" className={`${styles.btn} ${ui.rv} ${styles.getInTouch}`}>Get in touch</a>
        </section>
      </main>
    </SiteShell>
  )
}
