import { useEffect, useRef } from 'react'
import { reducedMotion } from '../../lib/reducedMotion.ts'

/**
 * The Passion section's canvas: an accent trail that follows the pointer over
 * the section and fades within 2.6s. Left alone for 1.5s it draws by itself
 * along a slow figure. With reduced motion it shows one still trail instead.
 *
 * The drawing is the export's, step for step.
 */
export function usePaint() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    const host = cv?.parentElement
    const ctx = cv?.getContext('2d')
    if (!cv || !host || !ctx) return
    const accent = getComputedStyle(cv).getPropertyValue('--acc').trim() || '#FF5B2E'
    const mq = reducedMotion()
    let W = 0, H = 0, pts: { x: number, y: number, t: number }[] = [], last = -1e9, raf = 0
    const LIFE = 2600
    const auto = (t: number) => ({ x: W * (0.62 + 0.3 * Math.sin(t / 900)), y: H * (0.42 + 0.3 * Math.sin(t / 620 + 1)) })
    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H)
      ctx.lineCap = 'round'
      ctx.strokeStyle = accent
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], k = 1 - (now - b.t) / LIFE
        if (k <= 0 || b.t - a.t > 200) continue
        ctx.globalAlpha = k * 0.85; ctx.lineWidth = 1.5 + 7 * k
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    const still = () => { pts = []; for (let t = 0; t < 2400; t += 30) pts.push({ ...auto(t * 2.4), t: 2400 * 0.4 + t * 0.6 }); draw(2400) }
    const tick = (now: number) => {
      if (now - last > 1500) pts.push({ ...auto(now), t: now })
      while (pts.length && now - pts[0].t > LIFE) pts.shift()
      draw(now)
      raf = requestAnimationFrame(tick)
    }
    const size = () => {
      const r = host.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2)
      W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d)
      ctx.setTransform(d, 0, 0, d, 0, 0)
      if (mq.matches) still()
    }
    const onMove = (e: PointerEvent) => {
      if (mq.matches) return
      const r = host.getBoundingClientRect(), now = performance.now()
      pts.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: now }); last = now
    }
    host.addEventListener('pointermove', onMove)
    const onMq = () => { cancelAnimationFrame(raf); if (mq.matches) still(); else raf = requestAnimationFrame(tick) }
    mq.addEventListener('change', onMq)
    const ro = new ResizeObserver(size)
    ro.observe(host)
    size()
    onMq()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      host.removeEventListener('pointermove', onMove)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  return ref
}
