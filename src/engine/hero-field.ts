/* ── HERO · ANTIGRAVITY PARTICLE FIELD ──
   Reference: antigravity.google hero. Dashes rest scattered across the hero;
   the ones inside the magnet radius are pulled onto a breathing ring centred
   on a lagging "virtual mouse", each dash oriented radially. Dash scale falls
   off with distance from the ring, so only the halo around the cursor reads.
   When the pointer is idle the ring drifts on its own. */
import { prefersReducedMotion } from "./math"

const CFG = {
  viewUnits: 31.5, // world units across the hero height
  ringRadius: 7,
  magnetRadius: 10,
  fadeWidth: 9, // distance from the ring where dashes shrink to zero
  waveSpeed: 0.4,
  waveAmplitude: 1,
  fieldStrength: 10,
  lerpSpeed: 0.1, // per 60 fps frame
  mouseLerp: 0.05,
  pulseSpeed: 3,
  variance: 1,
  dashLen: 0.36, // world units
  dashWidth: 0.11,
  idleMs: 2000,
}
const BUCKETS = 10

type Particle = {
  mx: number; my: number; mz: number
  cx: number; cy: number; cz: number
  t: number; speed: number; rr: number
}

export function mountHeroField(hero: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  const reduceMotion = prefersReducedMotion()
  const buckets: number[][] = Array.from({ length: BUCKETS }, () => [])

  let W = 0, H = 0, dpr = 1, U = 1
  let P: Particle[] = []
  const vMouse = { x: 0, y: 0 }
  const pointer = { x: 0, y: 0, last: -1e9, has: false }
  let running = false, lastT = 0, clock = 0, raf = 0

  function build() {
    const wu = W / U, hu = H / U
    const count = Math.round(Math.min(1500, Math.max(360, (W * H) / 950)))
    P = new Array(count)
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * wu
      const y = (Math.random() - 0.5) * hu
      const z = (Math.random() - 0.5) * 20
      P[i] = {
        mx: x, my: y, mz: z, cx: x, cy: y, cz: z,
        t: Math.random() * 100,
        speed: 0.01 + Math.random() / 200,
        rr: (Math.random() - 0.5) * 2,
      }
    }
    vMouse.x = wu * 0.12
    vMouse.y = -hu * 0.08
  }

  function resize() {
    const r = hero.getBoundingClientRect()
    W = r.width; H = r.height
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
    U = H / CFG.viewUnits
    build()
  }

  function frame(now: number) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016)
    lastT = now
    clock += dt
    const f = dt * 60
    const wu = W / U, hu = H / U

    let destX: number, destY: number
    if (pointer.has && now - pointer.last < CFG.idleMs) {
      destX = pointer.x; destY = pointer.y
    } else if (reduceMotion) {
      destX = vMouse.x; destY = vMouse.y
    } else {
      destX = Math.sin(clock * 0.5) * (wu / 4)
      destY = Math.cos(clock * 0.5 * 2) * (hu / 4)
    }
    const km = 1 - Math.pow(1 - CFG.mouseLerp, f)
    vMouse.x += (destX - vMouse.x) * km
    vMouse.y += (destY - vMouse.y) * km

    const kl = 1 - Math.pow(1 - CFG.lerpSpeed, f)
    const dev = 5 / (CFG.fieldStrength + 0.1)
    for (let b = 0; b < BUCKETS; b++) buckets[b].length = 0

    for (let i = 0; i < P.length; i++) {
      const p = P[i]
      p.t += (p.speed / 2) * f

      let tx = p.mx, ty = p.my, tz = p.mz
      const dx = p.mx - vMouse.x, dy = p.my - vMouse.y
      const d = Math.sqrt(dx * dx + dy * dy)
      if (d < CFG.magnetRadius) {
        const ang = Math.atan2(dy, dx)
        const wave = Math.sin(p.t * CFG.waveSpeed + ang) * (0.5 * CFG.waveAmplitude)
        const R = CFG.ringRadius + wave + p.rr * dev
        tx = vMouse.x + R * Math.cos(ang)
        ty = vMouse.y + R * Math.sin(ang)
        tz = p.mz + Math.sin(p.t) * CFG.waveAmplitude
      }
      p.cx += (tx - p.cx) * kl
      p.cy += (ty - p.cy) * kl
      p.cz += (tz - p.cz) * kl

      const rx = p.cx - vMouse.x, ry = p.cy - vMouse.y
      const rd = Math.sqrt(rx * rx + ry * ry) || 1e-4
      let s = 1 - Math.abs(rd - CFG.ringRadius) / CFG.fadeWidth
      if (s <= 0.03) continue
      if (s > 1) s = 1
      s *= 0.8 + Math.sin(p.t * CFG.pulseSpeed) * 0.2 * CFG.variance
      s *= 50 / (50 - p.cz) // depth: nearer = larger

      const half = CFG.dashLen * s * U * 0.5
      const ux = rx / rd, uy = ry / rd // radial orientation
      const px = W * 0.5 + p.cx * U, py = H * 0.5 + p.cy * U
      let bi = Math.floor((s / 1.3) * BUCKETS)
      if (bi >= BUCKETS) bi = BUCKETS - 1
      buckets[bi].push(px - ux * half, py - uy * half, px + ux * half, py + uy * half)
    }

    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx!.clearRect(0, 0, W, H)
    ctx!.strokeStyle = "#fff"
    ctx!.lineCap = "round"
    for (let b = 0; b < BUCKETS; b++) {
      const arr = buckets[b]
      if (!arr.length) continue
      const level = ((b + 0.5) / BUCKETS) * 1.3
      ctx!.globalAlpha = Math.min(1, 0.2 + level * 0.75)
      ctx!.lineWidth = Math.max(0.6, CFG.dashWidth * U * level)
      ctx!.beginPath()
      for (let k = 0; k < arr.length; k += 4) {
        ctx!.moveTo(arr[k], arr[k + 1])
        ctx!.lineTo(arr[k + 2], arr[k + 3])
      }
      ctx!.stroke()
    }
    ctx!.globalAlpha = 1
  }

  const start = () => {
    if (!running) { running = true; lastT = 0; raf = requestAnimationFrame(frame) }
  }
  const stop = () => { running = false; cancelAnimationFrame(raf) }

  const onPointer = (e: PointerEvent) => {
    const r = hero.getBoundingClientRect()
    pointer.x = (e.clientX - r.left - W * 0.5) / U
    pointer.y = (e.clientY - r.top - H * 0.5) / U
    pointer.last = performance.now()
    pointer.has = true
  }

  window.addEventListener("pointermove", onPointer, { passive: true })
  window.addEventListener("resize", resize)
  resize()

  const io = new IntersectionObserver((entries) => {
    entries[0].isIntersecting ? start() : stop()
  })
  io.observe(hero)

  return () => {
    stop()
    io.disconnect()
    window.removeEventListener("pointermove", onPointer)
    window.removeEventListener("resize", resize)
  }
}
