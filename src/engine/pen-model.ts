// @ts-nocheck — three@0.128 ships no types
/* ── NOIR PEN · MODEL + MATERIALS ──
   The Meshy OBJ (public/assets/pen/noir-pen.obj) is one untextured shell,
   pre-oriented so model Y is the pen axis (tip at 0, top at PEN_LEN) and the
   clip sits on +Z. Everything that makes it read as lacquered resin and
   platinum-plated metal is generated here:
   · the shell is cut by exact planes into parts (no jagged seams)
   · resin / metal / engraving bands are painted into small textures indexed
     by the distance along the axis (colour, roughness, metalness, clearcoat)
   · the end of the cap gets a white inlaid star through a planar map
   · a studio environment (long strip softboxes on black) gives the long
     specular streaks of product photography. */
import * as THREE from "three"

export const PEN_LEN = 1.9
/* plane cuts between parts, in model Y (measured from the geometry) */
export const CUT = { nib: 0.103, grip: 0.4, body: 0.778, dome: 1.79 }
/* hidden ink cartridge, sits inside grip + barrel */
export const CART = { y0: 0.16, y1: 0.86, r: 0.066 }

/* ── surface finishes (sRGB colour, roughness, metalness, clearcoat) ── */
const RESIN = { col: [8, 8, 9], rough: 0.24, metal: 0, coat: 1 }
const PLAT = { col: [228, 229, 232], rough: 0.12, metal: 1, coat: 0 }
const PLAT_HI = { col: [236, 237, 240], rough: 0.07, metal: 1, coat: 0 }
const PLAT_SATIN = { col: [196, 198, 202], rough: 0.34, metal: 1, coat: 0 }
const GROOVE = { col: [18, 18, 20], rough: 0.5, metal: 0.5, coat: 0 }
const BALL = { col: [150, 150, 156], rough: 0.22, metal: 1, coat: 0 }

/* finish at a given distance along the axis */
function finishAt(y: number) {
  if (y < 0.012) return BALL // writing ball
  if (y < 0.1) return PLAT // tip cone
  if (y < 0.103) return PLAT_SATIN // joint
  if (y < 0.778) return RESIN // barrel
  /* centre ring band: ring · groove · ring · raised ring · engraved band · ring */
  if (y < 0.792) return PLAT
  if (y < 0.799) return GROOVE
  if (y < 0.822) return PLAT
  if (y < 0.848) return PLAT_HI
  if (y < 0.851) return GROOVE
  if (y < 0.884) {
    // fine engraved lines: alternating polished / satin rings
    return Math.floor((y - 0.851) / 0.0021) % 2 ? PLAT_SATIN : PLAT
  }
  if (y < 0.889) return GROOVE
  if (y < 0.897) return PLAT
  if (y < 1.664) return RESIN // cap
  if (y < 1.718) return PLAT // clip ring
  return RESIN // crown
}

function bandTextures() {
  const H = 2048, Wd = 4
  const mk = () => {
    const c = document.createElement("canvas")
    c.width = Wd; c.height = H
    return c
  }
  const cCol = mk(), cRm = mk()
  const gCol = cCol.getContext("2d"), gRm = cRm.getContext("2d")
  const iCol = gCol.createImageData(Wd, H), iRm = gRm.createImageData(Wd, H)
  for (let r = 0; r < H; r++) {
    // flipY: canvas top row is v = 1 = top of the pen
    const y = (1 - (r + 0.5) / H) * PEN_LEN
    const f = finishAt(y)
    for (let x = 0; x < Wd; x++) {
      const o = (r * Wd + x) * 4
      iCol.data[o] = f.col[0]; iCol.data[o + 1] = f.col[1]; iCol.data[o + 2] = f.col[2]; iCol.data[o + 3] = 255
      // packed like glTF: R = clearcoat, G = roughness, B = metalness
      iRm.data[o] = f.coat * 255; iRm.data[o + 1] = f.rough * 255; iRm.data[o + 2] = f.metal * 255; iRm.data[o + 3] = 255
    }
  }
  gCol.putImageData(iCol, 0, 0)
  gRm.putImageData(iRm, 0, 0)
  const map = new THREE.CanvasTexture(cCol)
  map.encoding = THREE.sRGBEncoding
  const rm = new THREE.CanvasTexture(cRm)
  ;[map, rm].forEach((t) => {
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping
    t.anisotropy = 8
  })
  return { map, rm }
}

/* white six-point star inlaid in the black crown, planar-mapped along Y */
const STAR_SPAN = 0.13 // model units covered by half the star texture
const STAR_R = 0.064
function starTexture() {
  const S = 1024
  const c = document.createElement("canvas")
  c.width = c.height = S
  const g = c.getContext("2d")
  g.fillStyle = "rgb(" + RESIN.col.join(",") + ")"
  g.fillRect(0, 0, S, S)
  const R = (STAR_R / (2 * STAR_SPAN)) * S
  /* six points with rounded tips and soft inner corners: a star polygon,
     filled, then stroked with round joins to round every corner */
  const round = R * 0.26
  const outer = R - round / 2, inner = R * 0.56
  g.save()
  g.translate(S / 2, S / 2)
  g.beginPath()
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2
    const r = i % 2 ? inner : outer
    i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  g.closePath()
  g.fillStyle = g.strokeStyle = "#eeede8"
  g.lineJoin = "round"
  g.lineWidth = round
  g.fill()
  g.stroke()
  g.restore()
  const t = new THREE.CanvasTexture(c)
  t.encoding = THREE.sRGBEncoding
  t.anisotropy = 8
  return t
}

/* product-photography studio: long strip softboxes on black, so the
   lacquer and the metal carry long clean highlights along the barrel */
export function studioEnvironment(renderer) {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ color: 0x040405, side: THREE.BackSide })))
  const panel = (w, h, k, p, tint = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide }),
    )
    m.position.set(p[0], p[1], p[2])
    m.lookAt(0, 0, 0)
    s.add(m)
  }
  panel(30, 1.8, 9, [0, 10, 4])          // overhead strip → main streak along the top
  panel(9, 6, 3.4, [9, 7, 10])           // key softbox, front-right
  panel(30, 0.8, 2.6, [0, -7, 8])        // low front strip → thin lower streak
  panel(30, 1.2, 3.2, [0, 5, -11])       // back rim → edge separation from the page
  panel(1.4, 16, 1.6, [-14, 1, 3], 0xdfe4ff) // cool side kicker
  panel(14, 14, 0.18, [0, -16, 0])       // faint floor bounce
  const pm = new THREE.PMREMGenerator(renderer)
  const rt = pm.fromScene(s, 0.015)
  pm.dispose()
  s.traverse((o) => {
    if (o.geometry) o.geometry.dispose()
    if (o.material) o.material.dispose()
  })
  return rt.texture
}

/* ── geometry: exact plane slicing ── */
type Vtx = { p: number[]; n: number[] }

function lerpV(a: Vtx, b: Vtx, t: number): Vtx {
  const n = [a.n[0] + (b.n[0] - a.n[0]) * t, a.n[1] + (b.n[1] - a.n[1]) * t, a.n[2] + (b.n[2] - a.n[2]) * t]
  const l = Math.hypot(n[0], n[1], n[2]) || 1
  return {
    p: [a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t, a.p[2] + (b.p[2] - a.p[2]) * t],
    n: [n[0] / l, n[1] / l, n[2] / l],
  }
}

function splitPoly(poly: Vtx[], c: number) {
  const lo: Vtx[] = [], hi: Vtx[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length]
    const da = a.p[1] - c, db = b.p[1] - c
    ;(da < 0 ? lo : hi).push(a)
    if (da < 0 !== db < 0) {
      const m = lerpV(a, b, da / (da - db))
      lo.push(m); hi.push(m)
    }
  }
  return [lo, hi]
}

/* cut every triangle by the planes y = cuts[i]; returns one bucket per band */
function sliceBands(pos, nor, cuts: number[]) {
  const bands = cuts.map(() => [] as Vtx[][]).concat([[]])
  for (let t = 0; t < pos.length; t += 9) {
    let poly: Vtx[] = [0, 3, 6].map((o) => ({
      p: [pos[t + o], pos[t + o + 1], pos[t + o + 2]],
      n: nor ? [nor[t + o], nor[t + o + 1], nor[t + o + 2]] : [0, 1, 0],
    }))
    for (let k = 0; k < cuts.length && poly.length >= 3; k++) {
      const [lo, hi] = splitPoly(poly, cuts[k])
      if (lo.length >= 3) bands[k].push(lo)
      poly = hi
    }
    if (poly.length >= 3) bands[cuts.length].push(poly)
  }
  return bands
}

/* fan-triangulate polygons into a BufferGeometry; uvFn gives each vertex's uv */
function toGeometry(polys: Vtx[][], uvFn) {
  const P = [], N = [], U = []
  for (const poly of polys) {
    for (let i = 1; i < poly.length - 1; i++) {
      for (const v of [poly[0], poly[i], poly[i + 1]]) {
        P.push(v.p[0], v.p[1], v.p[2])
        N.push(v.n[0], v.n[1], v.n[2])
        const uv = uvFn(v.p)
        U.push(uv[0], uv[1])
      }
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3))
  g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2))
  g.computeBoundingBox()
  return g
}

/* cap radius along the axis (median of the shell, clip excluded) */
const CAP_R = [[0.9, 0.134], [1.2, 0.1355], [1.4, 0.13], [1.6, 0.1235], [1.7, 0.1215]]
function capRadius(y: number) {
  if (y <= CAP_R[0][0]) return CAP_R[0][1]
  for (let i = 1; i < CAP_R.length; i++) {
    if (y <= CAP_R[i][0]) {
      const [y0, r0] = CAP_R[i - 1], [y1, r1] = CAP_R[i]
      return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)
    }
  }
  return CAP_R[CAP_R.length - 1][1]
}
const isClip = (poly: Vtx[]) => {
  let x = 0, y = 0, z = 0
  poly.forEach((v) => { x += v.p[0]; y += v.p[1]; z += v.p[2] })
  x /= poly.length; y /= poly.length; z /= poly.length
  /* where the clip meets the clip ring, only what stands proud of the ring
     (r 0.134) is clip — the ring itself stays on the cap */
  const min = y > 1.655 ? 0.14 : capRadius(y) + 0.007
  return y > 0.93 && y < 1.7 && z > 0 && Math.abs(x) < 0.064 && Math.hypot(x, z) > min
}

/* ── build the part rig ── */
export function buildPenParts(srcGeom) {
  const pos = srcGeom.attributes.position.array
  const nor = srcGeom.attributes.normal ? srcGeom.attributes.normal.array : null
  const [nibP, gripP, bodyP, capP, domeP] = sliceBands(pos, nor, [CUT.nib, CUT.grip, CUT.body, CUT.dome])
  const clipP = capP.filter(isClip)
  const capBodyP = capP.filter((p) => !isClip(p))

  const axial = (p) => [0.5, p[1] / PEN_LEN]
  const planar = (p) => [0.5 + p[0] / (2 * STAR_SPAN), 0.5 + p[2] / (2 * STAR_SPAN)]

  const { map, rm } = bandTextures()
  /* lacquer + plating, all driven by the band maps */
  const shellMat = () =>
    new THREE.MeshPhysicalMaterial({
      map, roughnessMap: rm, metalnessMap: rm, clearcoatMap: rm,
      roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.035,
      envMapIntensity: 1, transparent: true,
    })
  const platinum = () =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color().setRGB(...PLAT.col.map((c) => c / 255)).convertSRGBToLinear(),
      metalness: 1, roughness: 0.1, envMapIntensity: 1.1, transparent: true,
    })
  const crown = () =>
    new THREE.MeshPhysicalMaterial({
      map: starTexture(), metalness: 0, roughness: RESIN.rough,
      clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 1, transparent: true,
    })

  const geos = {
    nib: toGeometry(nibP, axial),
    grip: toGeometry(gripP, axial),
    body: toGeometry(bodyP, axial),
    cap: toGeometry(capBodyP, axial),
    dome: toGeometry(domeP, planar),
    clip: toGeometry(clipP, axial),
  }
  return { geos, shellMat, platinum, crown }
}

/* a strip of lacquer under the clip, so lifting the clip leaves no hole */
export function clipSeat(mat) {
  const len = 1.668 - 0.93
  const g = new THREE.CylinderGeometry(capRadius(1.668) - 0.0015, capRadius(0.93) - 0.0015, len, 12, 1, true, -0.5, 1.0)
  const uv = g.attributes.uv
  const p = g.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, (p.getY(i) + 0.93 + len / 2) / PEN_LEN)
  const m = new THREE.Mesh(g, mat)
  m.position.y = 0.93 + len / 2
  return m
}
