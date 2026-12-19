import { useEffect, useRef } from 'react'
import { reducedMotion } from '../lib/reducedMotion'

/** Distance between dots, in CSS pixels. */
const GRID = 26
/** How far the glow reaches from its centre, in CSS pixels. */
const REACH = 230
/** After this long without a pointer move, the glow drifts on its own. */
const IDLE_MS = 2500

/**
 * The hero's dot field: a grid of dots that a glow pushes apart and tints with
 * the accent colour. The glow follows the pointer over the canvas's parent and
 * drifts when the pointer is idle. With reduced motion it paints one frame.
 *
 * Attach the returned ref to a <canvas> that fills its parent.
 */
export function useDotField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    const tokens = getComputedStyle(canvas)
    const accent = tokens.getPropertyValue('--acc').trim() || '#FF5B2E'
    const ink = tokens.getPropertyValue('--text').trim() || '#EFECE4'
    const motion = reducedMotion()

    let width = 0
    let height = 0
    let raf = 0
    // Pointer position, the glow's eased position, and the last pointer move.
    let pointerX = 0
    let pointerY = 0
    let glowX: number | null = null
    let glowY = 0
    let lastMove = -1e9

    const draw = (t: number, still = false) => {
      if (!width) return
      let targetX = pointerX
      let targetY = pointerY
      if (still) {
        targetX = width * 0.74
        targetY = height * 0.36
      } else if (t - lastMove > IDLE_MS) {
        targetX = width * (0.5 + 0.38 * Math.sin(t / 2300))
        targetY = height * (0.45 + 0.3 * Math.sin(t / 1700 + 1))
      }
      if (glowX === null || still) {
        glowX = targetX
        glowY = targetY
      }
      glowX += (targetX - glowX) * 0.08
      glowY += (targetY - glowY) * 0.08

      ctx.clearRect(0, 0, width, height)
      for (let x = GRID / 2; x < width; x += GRID) {
        for (let y = GRID / 2; y < height; y += GRID) {
          const dx = x - glowX
          const dy = y - glowY
          const d = Math.hypot(dx, dy) || 1
          const f = Math.max(0, 1 - d / REACH)
          const push = f * f * 26
          const wave = 0.5 + 0.5 * Math.sin(x * 0.012 + y * 0.018 - t * 0.0012)
          ctx.globalAlpha = Math.min(1, 0.1 + 0.16 * wave + f * 0.8)
          ctx.fillStyle = f > 0.04 ? accent : ink
          ctx.beginPath()
          ctx.arc(x + (dx / d) * push, y + (dy / d) * push, 1.1 + f * 2.8, 0, 6.2832)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const resize = () => {
      const rect = host.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(rect.width * dpr)
      canvas.height = Math.round(rect.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Resizing clears the canvas. With no loop running, repaint it now.
      if (!raf) draw(performance.now())
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const start = () => {
      if (motion.matches) {
        draw(0, true)
        return
      }
      const tick = (t: number) => {
        draw(t)
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointerX = e.clientX - rect.left
      pointerY = e.clientY - rect.top
      lastMove = performance.now()
    }

    const onMotionChange = () => {
      stop()
      start()
    }

    host.addEventListener('pointermove', onPointerMove)
    motion.addEventListener('change', onMotionChange)
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()
    start()

    return () => {
      stop()
      observer.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      motion.removeEventListener('change', onMotionChange)
    }
  }, [])

  return canvasRef
}
