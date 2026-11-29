/* ── AMBIENT DUST ──
   A fixed, page-wide layer of translucent white motes behind every section,
   so the black ground reads as air rather than a solid slab. Three depths:
   far motes are tiny, dim and slow; near ones are larger and parallax more
   with scroll; a few out-of-focus "bokeh" discs float closest to the eye.
   Sections can quiet the layer with `data-dust="<0..1>"` (the pen sequence
   uses this so its own spiral isn't drowned in background particles). */
import { prefersReducedMotion } from "./math"

type Mote = {
  x: number; y: number; z: number
  size: number; alpha: number
  vx: number; vy: number
  phase: number; tw: number; sway: number
}

const SPRITE = 64

function makeSprite() {
  const c = document.createElement("canvas")
  c.width = c.height = SPRITE
  const g = c.getContext("2d")!
  const h = SPRITE / 2
  const grad = g.createRadialGradient(h, h, 0, h, h, h)
  grad.addColorStop(0, "rgba(255,255,255,1)")
  grad.addColorStop(0.16, "rgba(255,255,255,0.9)")
  grad.addColorStop(0.38, "rgba(255,255,255,0.28)")
  grad.addColorStop(0.7, "rgba(255,255,255,0.06)")
  grad.addColorStop(1, "rgba(255,255,255,0)")
  g.fillStyle = grad
  g.fillRect(0, 0, SPRITE, SPRITE)
  return c
}

export function mountAmbientDust(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  const reduceMotion = prefersReducedMotion()
  const sprite = makeSprite()

  let W = 0, H = 0, dpr = 1
  let motes: Mote[] = []
  let running = false, raf = 0, lastT = 0, clock = 0
  let scrollS = window.scrollY
  let quiet = 1

  function spawn(): Mote {
    const z = Math.random() // 0 far … 1 near
    const bokeh = Math.random() < 0.05
    if (bokeh) {
      return {
        x: Math.random() * W, y: Math.random() * H, z: 1.2,
        size: 26 + Math.random() * 34,
        alpha: 0.035 + Math.random() * 0.045,
        vx: (Math.random() - 0.5) * 6, vy: -(3 + Math.random() * 5),
        phase: Math.random() * Math.PI * 2, tw: 0.15 + Math.random() * 0.25, sway: 18,
      }
    }
    return {
      x: Math.random() * W, y: Math.random() * H, z,
      size: 2.2 + z * z * 7 + Math.random() * 1.6,
      alpha: 0.12 + z * 0.34 + Math.random() * 0.1,
      vx: (Math.random() - 0.5) * (3 + z * 9),
      vy: -(1.5 + z * 7 + Math.random() * 3),
      phase: Math.random() * Math.PI * 2,
      tw: 0.35 + Math.random() * 1.1,
      sway: 4 + z * 14,
    }
  }

  function build() {
    const count = Math.round(Math.min(200, Math.max(48, (W * H) / 8000)))
    motes = Array.from({ length: count }, spawn)
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight
    const rebuild = Math.abs(w - W) > 1 || Math.abs(h - H) > 140 || motes.length === 0
    W = w; H = h
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    if (rebuild) build()
    if (!running) draw()
  }

  /* how loud the layer should be for the section under the viewport centre */
  function quietTarget() {
    const zones = document.querySelectorAll<HTMLElement>("[data-dust]")
    const mid = H * 0.5
    for (const el of zones) {
      const r = el.getBoundingClientRect()
      if (r.top < mid && r.bottom > mid) return parseFloat(el.dataset.dust || "1")
    }
    return 1
  }

  const wrap = (v: number, m: number) => ((v % m) + m) % m

  function draw() {
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx!.clearRect(0, 0, W, H)
    if (quiet < 0.01) return
    const pad = 70
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i]
      /* nearer motes slide further against the scroll: depth parallax */
      const par = 0.03 + m.z * 0.22
      const x = wrap(m.x + Math.sin(clock * 0.21 * m.tw + m.phase) * m.sway + pad, W + pad * 2) - pad
      const y = wrap(m.y - scrollS * par + pad, H + pad * 2) - pad
      const tw = 0.62 + 0.38 * Math.sin(clock * m.tw + m.phase * 3)
      ctx!.globalAlpha = m.alpha * tw * quiet
      const s = m.size
      ctx!.drawImage(sprite, x - s / 2, y - s / 2, s, s)
    }
    ctx!.globalAlpha = 1
  }

  function frame(now: number) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016)
    lastT = now
    clock += dt
    scrollS += (window.scrollY - scrollS) * (1 - Math.exp(-dt * 6))
    quiet += (quietTarget() - quiet) * (1 - Math.exp(-dt * 3))
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i]
      m.x += m.vx * dt
      m.y += m.vy * dt
    }
    draw()
  }

  function start() {
    if (running || reduceMotion) return
    running = true
    lastT = 0
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    running = false
    cancelAnimationFrame(raf)
  }
  const onVisibility = () => (document.hidden ? stop() : start())
  const onScrollStatic = () => {
    /* reduced motion: no drift, but keep the quiet zones honest */
    scrollS = window.scrollY
    quiet = quietTarget()
    draw()
  }

  window.addEventListener("resize", resize)
  document.addEventListener("visibilitychange", onVisibility)
  if (reduceMotion) window.addEventListener("scroll", onScrollStatic, { passive: true })
  resize()
  quiet = quietTarget()
  start()
  if (reduceMotion) draw()

  return () => {
    stop()
    window.removeEventListener("resize", resize)
    document.removeEventListener("visibilitychange", onVisibility)
    window.removeEventListener("scroll", onScrollStatic)
  }
}
