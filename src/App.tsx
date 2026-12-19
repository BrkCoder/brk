import styles from './App.module.css'
import { Contact } from './components/Contact/Contact.tsx'
import { Experience } from './components/Experience/Experience.tsx'
import { Header } from './components/Header/Header.tsx'
import { Hero } from './components/Hero/Hero.tsx'
import { Stack } from './components/Stack/Stack.tsx'
import { Stats } from './components/Stats/Stats.tsx'
import { Work } from './components/Work/Work.tsx'

export default function App() {
  return (
    <div id="top" className={styles.page}>
      <Header />
      {/* Not in the design export: an unstyled landmark for assistive tech. */}
      <main>
        <Hero />
        <Stats />
        <Work />
        <Stack />
        <Experience />
        <Contact />
      </main>
    </div>
  )
}
