// @ts-nocheck — three@0.128 ships no types; the pinned version keeps the
// lighting/encoding of the original model tuning.
/* ── SPECIFICATIONS · EXPLODED PEN ──
   One scroll value `u` (in stage heights, 0 = stage pinned) drives everything:
   fly-in from depth → levitate → disassemble → call out each part in turn.
   The tall scroller track + sticky stage hold the page on this section until
   the sequence ends, then scrolling continues normally. */
import * as THREE from "three"
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js"
import { clamp01, easeInOutCubic, prefersReducedMotion, seg, smooth, smoother } from "./math"
import { buildPenParts, CART, clipSeat, CUT, PEN_LEN, studioEnvironment } from "./pen-model"

export type SpecExplodeEls = {
  scroller: HTMLElement
  stage: HTMLElement
  canvas: HTMLCanvasElement
  header: HTMLElement
  counter: HTMLElement
  progress: HTMLElement // shadcn Progress indicator
  hint: HTMLElement
  onReady?: () => void
}

/* scroll timeline, in stage heights. u = 0 is the moment the stage pins:
   nothing moves before that, the pen only starts travelling once the
   section has locked the screen. */
export const SPEC_T = {
  enterStart: 0.0,  // pinned: pen starts far back, invisible
  enterEnd: 1.7,    // long, slow approach (was 1.4 stage heights, half before the pin)
  explodeStart: 2.05,
  explodeEnd: 3.15,
  calloutStart: 3.3,
  step: 0.65,       // scroll per part callout
  fade: 0.16,       // crossfade width between callouts
  total: 7.45,      // pinned length; track height = (total + 1) stages
}
const T = SPEC_T

/* part split, cartridge and materials live in pen-model.ts (model units,
   Y = pen axis, tip at 0, clip on +Z). Exploded offsets along the axis,
   sized so every part keeps a clear gap from its neighbour:
   nib -1.00…-0.90 · grip -0.79…-0.49 · cartridge -0.40…0.30 ·
   body 0.40…0.78 · cap 0.94…2.06 */
const EX = { cap: 0.16, clipLift: 0.15, cart: -0.56, grip: -0.33, nib: -0.11 }
const EXPLODED_MIN = EX.cart + EX.grip + EX.nib, EXPLODED_MAX = PEN_LEN + EX.cap
/* widest the rig gets off-axis: lifted clip on one side, spiral around it */
const RIG_HALF_H = 0.46
/* scene exposure: unlit far away → fully lit on arrival */
const EXPOSURE_DARK = 0.06, EXPOSURE_LIT = 1.15

const BASE = "assets/pen/"

/* opened straight from disk (file://): browsers block fetch() and WebGL
   textures there, so pull the same assets from a bundled <script> instead */
function loadBundle(): Promise<any> {
  if (location.protocol !== "file:") return Promise.resolve(null)
  if ((window as any).NOIR_PEN_DATA) return Promise.resolve((window as any).NOIR_PEN_DATA)
  return new Promise((res) => {
    const s = document.createElement("script")
    s.src = BASE + "pen-data.js"
    s.onload = () => res((window as any).NOIR_PEN_DATA || null)
    s.onerror = () => res(null)
    document.head.appendChild(s)
  })
}

export function mountSpecExplode(els: SpecExplodeEls) {
  const { scroller, stage, canvas, header, counter, progress, hint } = els
  const reduceMotion = prefersReducedMotion()
  let disposed = false
  let navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 72

  const callouts = Array.from(stage.querySelectorAll<HTMLElement>(".callout")).map((el) => ({
    el,
    part: el.dataset.part!,
    side: el.dataset.side as "above" | "below",
    leader: el.querySelector<HTMLElement>(".callout-leader")!,
    body: el.querySelector<HTMLElement>(".callout-body")!,
    w: 0, h: 0, leaderPx: 0, flip: false, shown: null as boolean | null,
  }))

  /* renderer */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputEncoding = THREE.sRGBEncoding
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = EXPOSURE_DARK

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120)
  camera.position.set(0, 0, 5.5)

  /* reflections come from the studio environment; the direct lights only
     add a little shape and the pin-point glints on the lacquer */
  scene.environment = studioEnvironment(renderer)
  scene.add(new THREE.AmbientLight(0xffffff, 0.12))
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1)
  keyLight.position.set(4, 7, 5)
  scene.add(keyLight)
  const fillLight = new THREE.DirectionalLight(0xaab0cc, 0.35)
  fillLight.position.set(-6, -2, -4)
  scene.add(fillLight)
  const rimLight = new THREE.DirectionalLight(0xffffff, 0.7)
  rimLight.position.set(0, -8, -2)
  scene.add(rimLight)

  /* ambient depth particles — drift toward the viewer while the pen flies in */
  const N = 280
  const pPos = new Float32Array(N * 3), pVel = new Float32Array(N * 3)
  const tanH = Math.tan(THREE.MathUtils.degToRad(22.5))
  for (let i = 0; i < N; i++) {
    const z = 2.5 - Math.random() * 34
    const depth = camera.position.z - z
    pPos[i * 3] = (Math.random() - 0.5) * 2 * depth * tanH * 1.9
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 2 * depth * tanH * 1.05
    pPos[i * 3 + 2] = z
    pVel[i * 3] = (Math.random() - 0.5) * 0.0004
    pVel[i * 3 + 1] = (Math.random() - 0.5) * 0.0004
  }
  const pGeom = new THREE.BufferGeometry()
  pGeom.setAttribute("position", new THREE.BufferAttribute(pPos, 3))
  const pMat = new THREE.PointsMaterial({ size: 0.014, color: 0xffffff, transparent: true, opacity: 0.34, sizeAttenuation: true })
  const points = new THREE.Points(pGeom, pMat)
  scene.add(points)

  /* root (placement, float, yaw) → axis (lay pen down: model Y → screen X)
     → roll (spin about pen axis; clip faces up) → model (centring) → parts */
  const root = new THREE.Group()
  const axis = new THREE.Group()
  const roll = new THREE.Group()
  const model = new THREE.Group()
  axis.rotation.z = -Math.PI / 2
  root.add(axis); axis.add(roll); roll.add(model)
  root.visible = false
  scene.add(root)

  /* ── particle spiral ──
     Three helical strands of soft white motes wrap the pen's axis. They only
     exist while the pen is apart: the spiral unfurls from the middle outward
     as the parts separate, and gathers back into the pen (radius and length
     collapsing) when scrolling up. All motion runs in the vertex shader. */
  /* twice the old count: the strands are ~3× thicker and must stay dense */
  const SPIRAL_N = window.innerWidth < 768 ? 2300 : 4600
  const sRand = new Float32Array(SPIRAL_N * 4)
  const sMeta = new Float32Array(SPIRAL_N * 2)
  for (let i = 0; i < SPIRAL_N; i++) {
    sRand[i * 4] = Math.random()
    sRand[i * 4 + 1] = Math.random()
    sRand[i * 4 + 2] = Math.random()
    sRand[i * 4 + 3] = Math.random()
    const bokeh = Math.random() < 0.045
    sMeta[i * 2] = Math.random() < 0.16 ? 3 : i % 2 // strand 0-1, or 3 = loose halo
    sMeta[i * 2 + 1] = bokeh ? 9 + Math.random() * 12 : 1.6 + Math.pow(Math.random(), 2.2) * 4.2 // px
  }
  const sGeom = new THREE.BufferGeometry()
  sGeom.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPIRAL_N * 3), 3))
  sGeom.setAttribute("aRand", new THREE.BufferAttribute(sRand, 4))
  sGeom.setAttribute("aMeta", new THREE.BufferAttribute(sMeta, 2))
  const SPIRAL_LEN = (EXPLODED_MAX - EXPLODED_MIN) * 1.22
  const sMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProg: { value: 0 },
      uLen: { value: SPIRAL_LEN },
      uRadius: { value: 0.27 },
      uPixel: { value: renderer.getPixelRatio() },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aRand;
      attribute vec2 aMeta;
      uniform float uTime, uProg, uLen, uRadius, uPixel;
      varying float vAlpha;
      varying float vSoft;
      const float TAU = 6.2831853;
      void main() {
        /* each mote flows slowly along the pen axis and wraps at the ends */
        float flow = fract(aRand.y + uTime * (0.006 + 0.012 * aRand.x));
        float s = flow - 0.5;
        /* unfurl: the middle first, the ends last, staggered per mote */
        float t0 = abs(s) * 1.1 + aRand.z * 0.2;
        float p = smoothstep(t0 * 0.62, t0 * 0.62 + 0.4, uProg);
        float y = s * uLen * mix(0.18, 1.0, p);
        /* helix: two strands, twisting along the axis, turning in time */
        /* strand motes fill a thick helical ribbon; halo motes drift loose.
           Ribbon cross-section: triangular spread (sum of two randoms), dense
           in the core and feathered at the edges, so the line is thick but
           still soft. */
        float halo = step(2.5, aMeta.x);
        float h1 = fract(sin(aRand.y * 91.7 + aRand.z * 13.1) * 43758.55);
        float h2 = fract(sin(aRand.w * 57.3 + aRand.x * 27.9) * 24634.63);
        float h3 = fract(sin(aRand.z * 33.1 + aRand.w * 71.3) * 31415.93);
        float spreadA = (aRand.x + h1) - 1.0; // -1..1, peaked at 0
        float spreadR = (aRand.w + h2) - 1.0;
        float spreadY = (h3 + fract(h1 * 7.13)) - 1.0;
        float ang = aMeta.x * TAU / 2.0 + s * 1.6 * TAU
                  + uTime * 0.2 /* one shared spin: per-mote speeds would smear the strands over time */
                  + mix(spreadA * 0.36, (aRand.x - 0.5) * TAU, halo);
        float r = uRadius * mix(1.0 + spreadR * 0.15, 0.5 + 1.2 * aRand.w, halo);
        y += spreadY * 0.075 * (1.0 - halo) * p;
        r *= 1.0 + 0.08 * sin(uTime * 0.7 + s * 6.0);
        r *= mix(0.04, 1.0, p);
        vec3 pos = vec3(cos(ang) * r, y, sin(ang) * r);
        /* slow curl so the strands breathe instead of turning rigidly */
        pos.x += sin(uTime * 0.45 + aRand.z * TAU + y * 2.1) * mix(0.022, 0.04, halo) * p;
        pos.z += cos(uTime * 0.38 + aRand.y * TAU + y * 1.6) * mix(0.022, 0.05, halo) * p;
        pos.y += sin(uTime * 0.3 + aRand.w * TAU) * 0.03 * p;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aMeta.y * uPixel * (5.5 / -mv.z) * (0.75 + 0.5 * (0.5 + 0.5 * sin(ang)));
        float big = smoothstep(6.0, 10.0, aMeta.y);
        float ends = smoothstep(0.0, 0.12, flow) * smoothstep(1.0, 0.88, flow);
        float twinkle = 0.68 + 0.32 * sin(uTime * (0.9 + 2.2 * aRand.z) + aRand.x * 40.0);
        float front = 0.5 + 0.5 * sin(ang); // near side of the helix reads brighter
        vAlpha = p * ends * twinkle * mix(0.95, 0.1, big) * mix(1.0, 0.45, halo) * (0.12 + 0.88 * front * front);
        vSoft = big;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying float vAlpha;
      varying float vSoft;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float core = exp(-d * d * 9.0);
        float halo = pow(1.0 - d, 2.0) * 0.4;
        float disc = smoothstep(1.0, 0.55, d) * 0.6; // out-of-focus motes
        float a = mix(core + halo, disc, vSoft);
        gl_FragColor = vec4(1.0, 1.0, 1.0, a * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const spiral = new THREE.Points(sGeom, sMat)
  spiral.frustumCulled = false
  spiral.visible = false
  spiral.renderOrder = 2
  axis.add(spiral)

  const parts = {}
  let allMats = []
  let ready = false

  /* dark disc that closes the opening left by a cut, so parts read as solid */
  const capMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.7, metalness: 0.2, side: THREE.DoubleSide })
  const discGeom = new THREE.CircleGeometry(1, 64)
  function addCutCap(parent, geom, yCut, inward) {
    const p = geom.attributes.position.array
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
    for (let i = 0; i < p.length; i += 3) {
      if (Math.abs(p[i + 1] - yCut) > 0.002) continue
      if (p[i] < x0) x0 = p[i]
      if (p[i] > x1) x1 = p[i]
      if (p[i + 2] < z0) z0 = p[i + 2]
      if (p[i + 2] > z1) z1 = p[i + 2]
    }
    if (x0 > x1) return
    const disc = new THREE.Mesh(discGeom, capMat)
    disc.rotation.x = -Math.PI / 2
    disc.scale.set(((x1 - x0) / 2) * 0.985, ((z1 - z0) / 2) * 0.985, 1)
    disc.position.set((x0 + x1) / 2, yCut + inward * 0.003, (z0 + z1) / 2)
    parent.add(disc)
  }

  function registerPart(name, obj, mats) {
    const box = new THREE.Box3().setFromObject(obj)
    const cy = (box.min.y + box.max.y) / 2
    parts[name] = {
      obj,
      /* base values, so a part can be dimmed (colour and reflections) while
         another one is being called out */
      mats: mats.map((m) => ({ m, base: m.color.clone(), env: m.envMapIntensity, coat: m.clearcoat || 0 })),
      anchor: {
        above: new THREE.Vector3(0, cy, box.max.z + 0.03),
        below: new THREE.Vector3(0, cy, box.min.z - 0.03),
      },
    }
    allMats = allMats.concat(mats)
  }

  /* ink cartridge: brushed steel nose + collar, smoked black reservoir */
  function buildCartridge() {
    const g = new THREE.Group()
    const metal = new THREE.MeshPhysicalMaterial({ color: 0xcfd1d4, metalness: 1, roughness: 0.26, transparent: true })
    const ink = new THREE.MeshPhysicalMaterial({
      color: 0x141416, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true,
    })
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.06, 40), metal)
    nose.position.y = CART.y0 + 0.03
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(CART.r + 0.003, CART.r + 0.003, 0.03, 48), metal)
    collar.position.y = CART.y0 + 0.075
    const tubeLen = CART.y1 - CART.y0 - 0.09 - CART.r * 0.5
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(CART.r, CART.r, tubeLen, 48), ink)
    tube.position.y = CART.y0 + 0.09 + tubeLen / 2
    const end = new THREE.Mesh(new THREE.SphereGeometry(CART.r, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), ink)
    end.scale.y = 0.5
    end.position.y = CART.y0 + 0.09 + tubeLen
    g.add(nose, collar, tube, end)
    return { group: g, mats: [metal, ink] }
  }

  /* load the OBJ, cut it into parts and dress it */
  loadBundle().then((bundle) => {
    if (disposed) return
    const onObj = (obj) => {
      if (disposed) return
      let src = null
      obj.traverse((c) => { if (c.isMesh && !src) src = c.geometry })
      const { geos, shellMat, platinum, crown } = buildPenParts(src)

      ;["nib", "grip", "body"].forEach((n) => {
        const mat = shellMat()
        const holder = new THREE.Group()
        holder.add(new THREE.Mesh(geos[n], mat))
        model.add(holder)
        registerPart(n, holder, [mat])
      })
      /* cap = lacquered shell + ring band + crown with the inlaid star */
      const capShell = shellMat(), crownMat = crown()
      const cap = new THREE.Group()
      cap.add(new THREE.Mesh(geos.cap, capShell), new THREE.Mesh(geos.dome, crownMat), clipSeat(capShell))
      model.add(cap)
      registerPart("cap", cap, [capShell, crownMat])

      const clipMat = platinum()
      const clip = new THREE.Group()
      clip.add(new THREE.Mesh(geos.clip, clipMat))
      model.add(clip)
      registerPart("clip", clip, [clipMat])

      addCutCap(parts.nib.obj, geos.nib, CUT.nib, -1)
      addCutCap(parts.grip.obj, geos.grip, CUT.nib, +1)
      addCutCap(parts.grip.obj, geos.grip, CUT.grip, -1)
      addCutCap(parts.body.obj, geos.body, CUT.grip, +1)
      addCutCap(parts.body.obj, geos.body, CUT.body, -1)
      addCutCap(parts.cap.obj, geos.cap, CUT.body, +1)

      const cart = buildCartridge()
      model.add(cart.group)
      registerPart("cartridge", cart.group, cart.mats)

      ready = true
      root.visible = true
      resize()
      els.onReady?.()
    }
    if (bundle) onObj(new OBJLoader().parse(bundle.obj))
    else new OBJLoader().load(BASE + "noir-pen.obj", onObj)
  })

  /* ── layout ── */
  let W = 1, H = 1, visW = 1, visH = 1, fit = 1
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight
    navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || navH
    renderer.setSize(W, H, false)
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    visH = 2 * camera.position.z * tanH
    visW = visH * camera.aspect
    const frac = camera.aspect < 1 ? 0.92 : camera.aspect < 1.3 ? 0.84 : 0.76
    /* the exploded pen spans the width; on short/wide screens the thick
       barrel, lifted clip and spiral must also fit the height, leaving room
       above and below for the callouts */
    const fitW = (visW * frac) / (EXPLODED_MAX - EXPLODED_MIN)
    const fitH = (visH * 0.5) / (2 * RIG_HALF_H)
    fit = Math.min(fitW, fitH)
    /* portrait: the pen is small on screen, so the spiral opens wider */
    sMat.uniforms.uRadius.value = camera.aspect < 1 ? 0.5 : 0.38
    sMat.uniforms.uPixel.value = renderer.getPixelRatio()
    scroller.style.height = Math.round((T.total + 1) * H) + "px"

    const leaderPx = Math.max(48, Math.min(130, H * 0.12))
    callouts.forEach((c) => {
      const r = c.body.getBoundingClientRect()
      c.w = r.width; c.h = r.height
      c.leaderPx = leaderPx
    })
  }
  window.addEventListener("resize", resize)
  resize()  /* callout boxes change size once Inter arrives — measure again */
  document.fonts?.ready.then(() => { if (!disposed) resize() })

  /* ── per-frame state ── */
  let uSmooth = null, running = false, lastT = 0, clock = 0, raf = 0
  let lastHeadO = "", lastCounter = ""
  const v3 = new THREE.Vector3()

  function setOpacity(a) {
    for (let i = 0; i < allMats.length; i++) {
      const m = allMats[i]
      const wantT = a < 0.999
      if (m.transparent !== wantT) { m.transparent = wantT; m.needsUpdate = true }
      m.opacity = a
    }
  }

  function project(part, side) {
    v3.copy(parts[part].anchor[side])
    parts[part].obj.localToWorld(v3)
    v3.project(camera)
    return { x: (v3.x + 1) * 0.5 * W, y: (1 - v3.y) * 0.5 * H }
  }

  function calloutOpacity(k, u) {
    const s = T.calloutStart + k * T.step, e = s + T.step, h = T.fade / 2
    const fin = smooth(seg(u, s - h, s + h))
    const fout = k === callouts.length - 1 ? 0 : smooth(seg(u, e - h, e + h))
    return fin * (1 - fout)
  }

  function update(u, dt) {
    clock += dt

    /* fly-in from depth. `eo` (0 far → 1 arrived) leaves and lands with zero
       velocity. Opacity and light both follow the distance: far away the pen
       is a faint, unlit silhouette; it lights up as it comes close, and dims
       again as it recedes when scrolling back up. */
    const e = seg(u, T.enterStart, T.enterEnd)
    const se = smoother(e)
    const eo = 1 - (1 - se) * (1 - se) // ease-out on top: steady growth on screen
    const z = -34 * (1 - eo)
    /* the silhouette appears first (dim), then lights up across almost the
       whole approach — a long, even ramp rather than a quick switch */
    const alpha = smoother(seg(e, 0.0, 0.55))
    const light = smoother(seg(e, 0.05, 0.95))
    /* geometric ramp: brightness is perceived in ratios, so this reads as an
       even "lighting up" instead of jumping to bright halfway through */
    const exposure = EXPOSURE_DARK * Math.pow(EXPOSURE_LIT / EXPOSURE_DARK, light)
    if (Math.abs(exposure - renderer.toneMappingExposure) > 1e-4) renderer.toneMappingExposure = exposure
    /* spiral lives only while the pen is apart; it gathers back as the
       parts reassemble on the way up */
    const spiralP = smoother(seg(u, T.explodeStart + 0.05, T.explodeEnd + 0.2))
    spiral.visible = ready && spiralP > 0.001
    sMat.uniforms.uProg.value = spiralP
    sMat.uniforms.uTime.value = reduceMotion ? 0 : clock
    /* background depth particles step back so the spiral owns the stage */
    pMat.opacity = 0.34 * (0.35 + 0.65 * light) * (1 - 0.6 * spiralP)
    points.position.z = eo * 6

    /* disassembly progress */
    const x = seg(u, T.explodeStart, T.explodeEnd)
    const capP = easeInOutCubic(seg(x, 0.0, 0.4))
    const clipP = easeInOutCubic(seg(x, 0.25, 0.6))
    const cartP = easeInOutCubic(seg(x, 0.35, 0.8))
    const gripP = easeInOutCubic(seg(x, 0.62, 0.92))
    const nibP = easeInOutCubic(seg(x, 0.72, 1.0))
    const allP = easeInOutCubic(x)

    if (ready) {
      parts.cap.obj.position.y = EX.cap * capP
      parts.clip.obj.position.y = EX.cap * capP
      parts.clip.obj.position.z = EX.clipLift * clipP
      parts.cartridge.obj.position.y = EX.cart * cartP
      parts.grip.obj.position.y = EX.cart * cartP + EX.grip * gripP
      parts.nib.obj.position.y = parts.grip.obj.position.y + EX.nib * nibP
      const cAssembled = PEN_LEN / 2, cExploded = (EXPLODED_MIN + EXPLODED_MAX) / 2
      model.position.y = -(cAssembled + (cExploded - cAssembled) * allP)
      setOpacity(alpha)
    }

    /* placement + levitation (pen stays lying down the whole time) */
    const floatAmt = reduceMotion ? 0 : 1
    root.scale.setScalar(fit)
    /* on the way in it rises slightly and swings round to face the viewer */
    const away = 1 - eo
    root.position.set(0, -visH * 0.035 - away * away * 1.6 + Math.sin(clock * 0.9) * 0.035 * floatAmt, z)
    root.rotation.y = -0.14 + away * 0.55 + Math.sin(clock * 0.5) * 0.025 * floatAmt
    roll.rotation.y = -Math.PI / 2 + 0.5 - away * 2.2 + Math.sin(clock * 0.6) * 0.03 * floatAmt

    /* callouts: crossfade one after another, highlight the active part */
    const inCallouts = smooth(seg(u, T.calloutStart - T.fade, T.calloutStart + T.fade * 0.5))
    /* the spiral softens while the callout text is being read */
    sMat.uniforms.uOpacity.value = 1 - 0.38 * inCallouts
    /* section title steps back while the callouts own the stage */
    const headO = (1 - smooth(seg(u, T.calloutStart - T.fade * 2, T.calloutStart))).toFixed(3)
    if (headO !== lastHeadO) { header.style.opacity = headO; lastHeadO = headO }

    let active = -1, best = 0
    const ops = callouts.map((_c, k) => {
      const o = calloutOpacity(k, u)
      if (o > best) { best = o; active = k }
      return o
    })

    if (ready) {
      const lvl = {}
      callouts.forEach((c, k) => { lvl[c.part] = 1 - inCallouts * (1 - ops[k]) * 0.72 })
      Object.keys(parts).forEach((name) => {
        const l = lvl[name] !== undefined ? lvl[name] : 1
        parts[name].mats.forEach((pm) => {
          /* black lacquer is mostly reflection, so dim the reflections too */
          pm.m.color.copy(pm.base).multiplyScalar(l)
          pm.m.envMapIntensity = pm.env * l
          if (pm.coat) pm.m.clearcoat = pm.coat * (0.25 + 0.75 * l)
        })
      })
    }

    scene.updateMatrixWorld()
    const top = navH + 12
    callouts.forEach((c, k) => {
      const o = ops[k]
      if (o < 0.005 || !ready) {
        if (c.shown !== false) { c.el.style.visibility = "hidden"; c.el.style.opacity = "0"; c.shown = false }
        return
      }
      const a = project(c.part, c.side)
      const gap = 6
      const flip = a.x + c.w > W - 24
      if (flip !== c.flip) { c.flip = flip; c.el.classList.toggle("is-flip", flip) }
      let L = c.leaderPx
      let y
      if (c.side === "above") {
        L = Math.max(28, Math.min(L, a.y - gap - c.h - top))
        y = a.y - gap - c.h - L
      } else {
        L = Math.max(28, Math.min(L, H - 70 - (a.y + gap + c.h)))
        y = a.y + gap
      }
      const xPos = flip ? a.x - c.w + 0.5 : a.x - 0.5
      const drift = (1 - o) * 10 * (c.side === "above" ? -1 : 1)
      c.leader.style.height = L.toFixed(1) + "px"
      c.el.style.transform = "translate3d(" + xPos.toFixed(1) + "px," + (y + drift).toFixed(1) + "px,0)"
      c.el.style.opacity = o.toFixed(3)
      if (c.shown !== true) { c.el.style.visibility = "visible"; c.shown = true }
    })

    /* footer: counter, progress, hint */
    const shown = active >= 0 && best > 0.5 ? active + 1 : 0
    const label = String(shown).padStart(2, "0") + " / " + String(callouts.length).padStart(2, "0")
    if (label !== lastCounter) { counter.textContent = label; lastCounter = label }
    const pct = clamp01(u / T.total) * 100
    progress.style.transform = "translateX(-" + (100 - pct).toFixed(2) + "%)"
    hint.style.opacity = (smooth(seg(u, 0.1, 0.6)) * (1 - smooth(seg(u, T.explodeStart - 0.1, T.explodeStart + 0.35)))).toFixed(3)

    /* particles drift */
    const pos = pGeom.attributes.position.array
    for (let i = 0; i < N; i++) {
      pos[i * 3] += pVel[i * 3]
      pos[i * 3 + 1] += pVel[i * 3 + 1]
    }
    pGeom.attributes.position.needsUpdate = true

    renderer.render(scene, camera)
  }

  const readU = () => -scroller.getBoundingClientRect().top / H

  function frame(now) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0.016)
    lastT = now
    const u = readU()
    if (uSmooth === null) uSmooth = u
    /* scroll inertia: lower = more glide behind the wheel */
    uSmooth += (u - uSmooth) * (1 - Math.exp(-dt * 4))
    update(uSmooth, dt)
  }

  const io = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        if (!running) { running = true; lastT = 0; raf = requestAnimationFrame(frame) }
      } else {
        running = false
        cancelAnimationFrame(raf)
      }
    },
    { rootMargin: "10% 0px" },
  )
  io.observe(scroller)

  return () => {
    disposed = true
    running = false
    cancelAnimationFrame(raf)
    io.disconnect()
    window.removeEventListener("resize", resize)
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose()
      const m = o.material
      if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => mm.dispose())
    })
    renderer.dispose()
  }
}
