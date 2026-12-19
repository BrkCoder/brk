import { useEffect, useRef } from 'react'
import { reducedMotion } from '../../lib/reducedMotion.ts'

/**
 * The portrait's lens: a circle that shows the avatar under the photo. It
 * drifts on its own, follows the pointer (and widens) while it is over the
 * card, which tilts towards it, and covers the whole card while `full` is on.
 * With reduced motion it stands still in the middle: closed, or covering the
 * card when `full`.
 *
 * The motion is the export's, step for step: it writes --x, --y, --r, --rx and
 * --ry on the card, which the card's CSS turns into the clip, ring and tilt.
 */
export function useFaceLens(full: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const fullRef = useRef(full)
  const stillRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const mq = reducedMotion()
    let R = el.getBoundingClientRect(), hover = false
    let x = R.width * 0.7, y = R.height * 0.3, r = 0, rx = 0, ry = 0, tx = x, ty = y, trx = 0, tryy = 0
    let raf = 0
    const put = () => {
      el.style.setProperty('--x', x.toFixed(1) + 'px'); el.style.setProperty('--y', y.toFixed(1) + 'px')
      el.style.setProperty('--r', r.toFixed(1) + 'px')
      el.style.setProperty('--rx', rx.toFixed(2) + 'deg'); el.style.setProperty('--ry', ry.toFixed(2) + 'deg')
    }
    const still = () => {
      if (!mq.matches) return
      R = el.getBoundingClientRect(); x = R.width / 2; y = R.height / 2; rx = ry = 0
      r = fullRef.current ? Math.hypot(R.width, R.height) : 0; put()
    }
    stillRef.current = still
    const tick = (now: number) => {
      R = el.getBoundingClientRect()
      let tr
      if (fullRef.current) tr = Math.hypot(R.width, R.height)
      else if (hover) tr = R.width * 0.3
      else { tr = R.width * 0.2; tx = R.width * (0.5 + 0.3 * Math.sin(now / 1300)); ty = R.height * (0.42 + 0.26 * Math.sin(now / 900 + 1)) }
      x += (tx - x) * 0.12; y += (ty - y) * 0.12; r += (tr - r) * 0.09
      rx += (trx - rx) * 0.1; ry += (tryy - ry) * 0.1
      put()
      raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      hover = true; tx = e.clientX - R.left; ty = e.clientY - R.top
      trx = -(ty / R.height - 0.5) * 12; tryy = (tx / R.width - 0.5) * 14
    }
    const onLeave = () => { hover = false; trx = tryy = 0 }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    const mode = () => { cancelAnimationFrame(raf); if (mq.matches) still(); else raf = requestAnimationFrame(tick) }
    mq.addEventListener('change', mode)
    mode()
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      mq.removeEventListener('change', mode)
      stillRef.current = null
    }
  }, [])

  // Toggling the avatar: the animation eases towards it, reduced motion jumps.
  useEffect(() => {
    fullRef.current = full
    stillRef.current?.()
  }, [full])

  return ref
}
