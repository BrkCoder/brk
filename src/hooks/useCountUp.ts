import { useEffect, useState } from 'react'
import { reducedMotion } from '../lib/reducedMotion'

interface CountUpOptions {
  /** Wait before counting starts, in ms. */
  delay?: number
  /** How long the count takes, in ms. */
  duration?: number
}

/**
 * Progress of a count-up, from 0 to 1 with a cubic ease-out. Multiply a target
 * by it and round. With reduced motion it is 1 from the first render.
 */
export function useCountUp({ delay = 500, duration = 1400 }: CountUpOptions = {}): number {
  const [progress, setProgress] = useState(() => (reducedMotion().matches ? 1 : 0))

  useEffect(() => {
    if (reducedMotion().matches) return

    const startAt = performance.now() + delay
    let raf = 0
    const step = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - startAt) / duration))
      setProgress(1 - Math.pow(1 - p, 3))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)

    return () => cancelAnimationFrame(raf)
  }, [delay, duration])

  return progress
}
