import * as THREE from 'three'
import { indiaMap, toIndia } from '../data/mapShapes'
import { places, workedIn } from '../data/places'
import { asset } from '../config/site'

/** Four numbers per point: x, y, z and tint (0 cool, 0.5 white, 1 orange). */
export type Cloud = Float32Array<ArrayBuffer>

const { PI, sin, cos, sqrt, hypot, floor } = Math

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Part { g: THREE.BufferGeometry; tint: number; /** Share of points, relative to its size */ weight?: number }

/** Spreads points over solid parts. Most sit on the edges, which makes the object readable. */
function solid(parts: Part[], n: number, out: Cloud, start = 0, edges = 0.6) {
  const rnd = random(7 + start)
  const tri: number[][] = [], line: number[][] = []
  let area = 0, length = 0
  for (const { g, tint, weight = 1 } of parts) {
    const geo = g.index ? g.toNonIndexed() : g
    const p = geo.attributes.position.array
    for (let i = 0; i < p.length; i += 9) {
      const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2]
      const bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2]
      area += hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) * weight
      tri.push([area, p[i], p[i + 1], p[i + 2], ax, ay, az, bx, by, bz, tint])
    }
    const e = new THREE.EdgesGeometry(g, 24).attributes.position.array
    for (let i = 0; i < e.length; i += 6) {
      const x = e[i + 3] - e[i], y = e[i + 4] - e[i + 1], z = e[i + 5] - e[i + 2]
      length += hypot(x, y, z) * weight
      line.push([length, e[i], e[i + 1], e[i + 2], x, y, z, tint])
    }
  }
  const find = (list: number[][], v: number) => {
    let lo = 0, hi = list.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (list[mid][0] < v) lo = mid + 1
      else hi = mid
    }
    return list[lo]
  }
  for (let i = start; i < start + n; i++) {
    const o = i * 4
    if (rnd() < edges && line.length) {
      const l = find(line, rnd() * length), t = rnd()
      out[o] = l[1] + l[4] * t; out[o + 1] = l[2] + l[5] * t; out[o + 2] = l[3] + l[6] * t; out[o + 3] = l[7]
    } else {
      const t = find(tri, rnd() * area)
      let u = rnd(), v = rnd()
      if (u + v > 1) { u = 1 - u; v = 1 - v }
      out[o] = t[1] + t[4] * u + t[7] * v; out[o + 1] = t[2] + t[5] * u + t[8] * v; out[o + 2] = t[3] + t[6] * u + t[9] * v; out[o + 3] = t[10]
    }
  }
}

/** Fills points from a function of two random numbers. */
function field(n: number, out: Cloud, start: number, f: (u: number, v: number, w: number) => [number, number, number, number]) {
  const rnd = random(31 + start)
  for (let i = start; i < start + n; i++) out.set(f(rnd(), rnd(), rnd()), i * 4)
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => new THREE.BoxGeometry(w, h, d).rotateZ(rz).translate(x, y, z)
const rod = (a: [number, number, number], b: [number, number, number], r: number, sides = 6) => {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), dir = to.clone().sub(from)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
  return new THREE.CylinderGeometry(r, r, dir.length(), sides).applyQuaternion(q).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
}
const wheel = (x: number, y: number, z: number, r: number) => new THREE.CylinderGeometry(r, r, 0.22, 16).rotateX(PI / 2).translate(x, y, z)

/** Lattice mast between two heights */
function mast(x: number, y0: number, y1: number, w: number, steps: number): Part[] {
  const parts: Part[] = []
  const c: [number, number][] = [[-w, -w], [w, -w], [w, w], [-w, w]]
  for (const [cx, cz] of c) parts.push({ g: rod([x + cx, y0, cz], [x + cx, y1, cz], 0.025, 4), tint: 1, weight: 1.5 })
  for (let i = 0; i < steps; i++) {
    const a = y0 + ((y1 - y0) * i) / steps, b = y0 + ((y1 - y0) * (i + 1)) / steps
    for (let k = 0; k < 4; k++) {
      const p = c[k], q = c[(k + 1) % 4]
      parts.push({ g: rod([x + p[0], a, p[1]], [x + q[0], b, q[1]], 0.014, 3), tint: 1 })
    }
  }
  return parts
}

const ground = (x: number, z: number) => 0.34 * sin(x * 0.9 + z * 0.5) + 0.22 * sin(x * 0.45 - z * 1.1 + 2) + 0.1 * sin(x * 2.3 + z * 1.7)

/** Truck-mounted rig. Its drill string stands at x = rigDrill and the ground is at rigGround. */
const rigParts = (): Part[] => [
    { g: box(4.1, 0.2, 0.9, 0, -0.95, 0), tint: 0.1 },
    { g: box(0.95, 1.15, 1.1, 1.75, -0.3, 0), tint: 0.1, weight: 1.3 },
    { g: box(0.06, 0.5, 0.9, 2.24, -0.1, 0), tint: 0.5 },
    { g: box(1.3, 0.75, 0.95, 0.35, -0.45, 0), tint: 0.1 },
    { g: box(0.7, 0.55, 0.9, -0.85, -0.55, 0), tint: 0.5 },
    ...[1.6, -0.5, -1.15].flatMap((x) => [wheel(x, -1.25, 0.5, 0.36), wheel(x, -1.25, -0.5, 0.36)]).map((g) => ({ g, tint: 0.5 })),
    ...mast(-1.95, -1.1, 3, 0.17, 12),
    { g: box(0.5, 0.45, 0.5, -1.95, 1.6, 0), tint: 1, weight: 2 },
    { g: rod([-1.95, 2.9, 0], [-1.95, -2.5, 0], 0.05), tint: 0.5, weight: 2 },
    { g: rod([-1.8, 1, 0], [-0.3, -0.7, 0], 0.045), tint: 0.5 },
]
export const rigDrill = -1.95, rigGround = -1.62, rigHead = 1.6

type Maker = (out: Cloud, n: number) => void

const makers: Record<string, Maker> = {
  /** Loose points around the page, for parts where the text should lead */
  dust: (o, n) => field(n, o, 0, (u, v, w) => [(u - 0.5) * 15, (v - 0.5) * 9.5, (w - 0.5) * 9 - 1.5, u * 7 % 1 > 0.9 ? 1 : 0.2]),

  /** The first screen: a block of ground, scanned. A rig stands on it and its hole reaches the water. */
  site: (o, n) => {
    const a = floor(n * 0.36), b = floor(n * 0.14), c = floor(n * 0.13), B = 2, D = 2.5
    const top = (x: number, z: number) => 0.06 + 0.3 * ground(x * 1.3 + 1, z * 1.3) * Math.min(1, hypot(x - 0.1, z) / 1.1)
    solid(rigParts(), a, o)
    for (let i = 0; i < a; i++) {
      o[i * 4] = (o[i * 4] + 1.95) * 0.5 - 0.35
      o[i * 4 + 1] = (o[i * 4 + 1] + 1.62) * 0.5 + 0.06
      o[i * 4 + 2] *= 0.5
    }
    // The hole and the steel in it
    field(b, o, a, (u, v, w) => {
      const y = 0.1 - u * 2.25, k = w < 0.5 ? v * 2 * PI : y * 9 + (v < 0.5 ? 0 : PI), r = w < 0.5 ? 0.045 : 0.13
      return [cos(k) * r - 0.35, y, sin(k) * r, 1]
    })
    // Water at the bottom
    field(c, o, a + b, (u, v, w) => {
      const ring = (floor(u * 6) + 1) / 6, k = v * 2 * PI
      return [cos(k) * ring * 1.45 - 0.2, -2.15 + 0.05 * sin(k * 3 + ring * 9), sin(k) * ring * 1.45, w > 0.75 ? 0.5 : 0.1]
    })
    const d = a + b + c
    field(n - d, o, d, (u, v, w) => {
      if (w < 0.3) {
        // Surface, drawn as survey lines
        const x = (u - 0.5) * 2 * B, z = (floor(v * 22) / 21 - 0.5) * 2 * B
        return [x, top(x, z), z, 0.22]
      }
      // Four walls: the edges of the layers are bright, the ground between them is thin
      const side = floor(v * 4), t = (v * 4 % 1 - 0.5) * 2 * B
      const x = side === 0 ? t : side === 1 ? B : side === 2 ? t : -B, z = side === 0 ? B : side === 1 ? t : side === 2 ? -B : t
      if (w > 0.92) { const e = side * 2 + 1; const cx = e === 1 || e === 3 ? B : -B, cz = e === 1 || e === 7 ? B : -B; return [cx, top(cx, cz) - u * D, cz, 0.5] }
      const layer = floor(u * 6)
      const y = layer === 0 ? top(x, z) : top(x, z) * (1 - layer / 6) - (layer / 6) * D + 0.07 * sin(t * 1.9 + layer * 2.1) * (layer < 6 ? 1 : 0)
      return [x, w < 0.74 ? y : top(x, z) - ((w - 0.74) / 0.18) * D, z, w < 0.74 ? 0.15 + (layer % 2) * 0.25 : 0.05]
    })
  },

  water: (o, n) => {
    const a = floor(n * 0.22), b = floor(n * 0.4)
    solid([
      { g: new THREE.CylinderGeometry(0.32, 0.32, 2.6, 20, 1, true).translate(-1.75, -0.95, 0), tint: 0.5 },
      { g: new THREE.TorusGeometry(0.42, 0.3, 14, 14, PI / 2).rotateZ(PI / 2).translate(-1.33, 0.35, 0), tint: 1 },
      { g: new THREE.CylinderGeometry(0.44, 0.44, 0.16, 20).translate(-1.75, -0.3, 0), tint: 1, weight: 2 },
    ], a, o)
    // The jet
    field(b, o, a, (u, v, w) => {
      const t = u ** 0.8, s = 0.24 + t * 0.2, k = v * 2 * PI, r = s * sqrt(w)
      return [-1.27 + t * 1.75, 0.77 + t * 0.55 - t * t * 3.3 + cos(k) * r, sin(k) * r, w > 0.93 ? 0.5 : 0]
    })
    // Rings in the pool
    field(n - a - b, o, a + b, (u, v, w) => {
      const ring = floor(u * 9) / 9, r = 0.15 + ring * 2, k = v * 2 * PI
      return [0.4 + cos(k) * r, -2.05 + 0.1 * sin(ring * 20) * (1 - ring) + (w > 0.9 ? (w - 0.9) * 7 * (1 - ring) : 0), sin(k) * r * 0.8, w > 0.9 ? 0.5 : 0.05]
    })
  },

  /** Water coming up the hole at the end of the depth section */
  jet: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const k = v * 2 * PI
      if (w < 0.5) { const r = 0.1 + 0.28 * sqrt(w * 2) * (0.5 + u * 0.5); return [cos(k) * r, -1.2 + u * 3.6, sin(k) * r, w > 0.42 ? 0.5 : 0] }
      const t = u, out = 0.25 + t * 2.3
      return [cos(k) * out, 2.4 + t * 0.9 - t * t * 3.4 + (w - 0.75) * 0.5, sin(k) * out, w > 0.92 ? 0.5 : 0.04]
    }),

  soil: (o, n) => {
    const a = floor(n * 0.6)
    const top: [number, number, number] = [0, 2.7, 0]
    solid([
      ...[0, 1, 2].map((i) => ({ g: rod(top, [cos((i * 2 * PI) / 3 + 0.5) * 1.75, -0.9, sin((i * 2 * PI) / 3 + 0.5) * 1.75], 0.055), tint: 1, weight: 1.3 })),
      { g: new THREE.CylinderGeometry(0.28, 0.28, 0.62, 18).translate(0, 0.85, 0), tint: 1, weight: 2.4 },
      { g: rod([0, 2.6, 0], [0, -2.3, 0], 0.045), tint: 0.5, weight: 1.6 },
      { g: new THREE.CylinderGeometry(0.13, 0.1, 0.8, 14).translate(0, -2.1, 0), tint: 0.5, weight: 2 },
    ], a, o, 0, 0.5)
    field(n - a, o, a, (u, v, w) => {
      const layer = floor(u * 5), k = v * 2 * PI, edge = w < 0.55
      const r = edge ? 1.9 : 1.9 * sqrt(w)
      return [cos(k) * r, -0.95 - layer * 0.42 + 0.05 * sin(k * 3 + layer * 2) - (edge ? (u * 5 % 1) * 0.3 : 0), sin(k) * r, 0.05 + 0.16 * layer]
    })
  },

  solar: (o, n) => {
    const a = floor(n * 0.84), parts: Part[] = []
    for (let row = 0; row < 4; row++) for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.5, z = (row - 1.5) * 1.55
      for (let c = 0; c < 3; c++) parts.push({ g: new THREE.PlaneGeometry(0.46, 1.05).rotateX(-PI / 2 + 0.5).translate(x + (c - 1) * 0.47, -0.1, z), tint: 0.05 + ((row + i) % 2) * 0.12 })
      parts.push({ g: rod([x, -0.2, z], [x, -1.3, z], 0.03, 4), tint: 1, weight: 1.6 })
    }
    solid(parts, a, o)
    field(n - a, o, a, (u, v) => {
      const k = v * 2 * PI
      return u < 0.45 ? [(u / 0.45 - 0.5) * 7, -1.3, (v - 0.5) * 6.4, 0.3] : [2.1 + cos(k) * 0.55 * sqrt((u - 0.45) / 0.55), 2.25 + sin(k) * 0.55 * sqrt((u - 0.45) / 0.55), -2.4, 1]
    })
  },

  mine: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const bench = floor(u * 8), k = v * 2 * PI, r = 2.9 - bench * 0.33
      const face = w < 0.45
      const rough = 0.07 * sin(k * 5 + bench) + 0.05 * sin(k * 11)
      // A haul road winds down through the benches
      if (u * 8 % 1 > 0.87) { const t = v; const q = t * 5 * PI; const rr = 2.95 - t * 2.3; return [cos(q) * rr, 1.05 - t * 2.9 + 0.04, sin(q) * rr, 1] }
      return [cos(k) * (r + rough - (face ? 0 : w * 0.3)), 1 - bench * 0.37 - (face ? (w / 0.45) * 0.37 : 0), sin(k) * (r + rough - (face ? 0 : w * 0.3)), 0.08 + bench * 0.05]
    }),

  rig: (o, n) => {
    const a = floor(n * 0.94)
    solid(rigParts(), a, o)
    field(n - a, o, a, (u, v) => [(u - 0.5) * 6, -1.62 - (v > 0.7 ? 0.03 : 0), (v - 0.5) * 2.6, 0.2])
  },

  oil: (o, n) => {
    const a = floor(n * 0.82), parts: Part[] = []
    const corner = (t: number, i: number): [number, number, number] => { const r = 1.1 - t * 0.85; const k = (i * PI) / 2 + PI / 4; return [cos(k) * r * 1.2 - 0.6, -2 + t * 4.6, sin(k) * r * 1.2] }
    for (let i = 0; i < 4; i++) parts.push({ g: rod(corner(0, i), corner(1, i), 0.03, 4), tint: 1, weight: 1.6 })
    for (let s = 0; s < 8; s++) for (let i = 0; i < 4; i++) {
      parts.push({ g: rod(corner(s / 8, i), corner((s + 1) / 8, (i + 1) % 4), 0.015, 3), tint: 1 })
      parts.push({ g: rod(corner(s / 8, i), corner(s / 8, (i + 1) % 4), 0.015, 3), tint: 0.5 })
    }
    parts.push({ g: new THREE.CylinderGeometry(0.7, 0.7, 1.1, 26).translate(1.9, -1.45, 0.3), tint: 0.1 }, { g: new THREE.CylinderGeometry(0.5, 0.5, 0.8, 22).translate(1.6, -1.6, -1.3), tint: 0.1 })
    solid(parts, a, o)
    field(n - a, o, a, (u, v) => [(u - 0.5) * 7, -2.03, (v - 0.5) * 5, 0.2])
  },

  /** Layers of ground floating over each other */
  strata: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const l = floor(w * 7), x = (u - 0.5) * 7, z = (floor(v * 26) / 26 - 0.5) * 4.4
      return [x, 2.2 - l * 0.72 + ground(x * 1.2 + l * 2, z) * 0.55, z, l === 3 ? 1 : 0.02 + (l % 3) * 0.16]
    }),

  /** Six-sided columns of basalt, the rock under Saurashtra */
  basalt: (o, n) => {
    const parts: Part[] = []
    for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) {
      if (Math.abs(q + r) > 3) continue
      const h = 1.2 + 1.9 * Math.abs(sin(q * 2.1 + r * 3.7)) + (3 - hypot(q, r)) * 0.3
      parts.push({ g: new THREE.CylinderGeometry(0.4, 0.4, h, 6).translate((q + r / 2) * 0.76, h / 2 - 2.3, r * 0.66), tint: (q * 7 + r * 3) % 5 === 0 ? 1 : 0.12 })
    }
    solid(parts, n, o, 0, 0.72)
  },

  /** Registration papers with a seal and a tick: everything can be checked */
  papers: (o, n) => {
    const a = floor(n * 0.66), parts: Part[] = []
    const sheet = (x: number, y: number, z: number, turn: number, front: boolean) => {
      const put = (g: THREE.BufferGeometry, tint: number, weight: number) => parts.push({ g: g.rotateZ(turn).translate(x, y, z), tint, weight })
      for (const e of [-1, 1]) put(box(0.05, 3.7, 0.03, e * 1.35, 0, 0), 0.45, front ? 2.2 : 1.1)
      for (const e of [-1, 1]) put(box(2.7, 0.05, 0.03, 0, e * 1.85, 0), 0.45, front ? 2.2 : 1.1)
      if (!front) return
      put(box(1.1, 0.2, 0.02, -0.5, 1.4, 0), 1, 2.4)
      ;[2.1, 1.8, 2.1, 1.5, 1.9].forEach((w, i) => put(box(w, 0.07, 0.02, w / 2 - 1.05, 0.95 - i * 0.34, 0), 0.1, 1.6))
    }
    sheet(-0.1, 0.25, -0.7, 0.2, false)
    sheet(-0.3, 0.2, -0.35, 0.09, false)
    sheet(-0.5, 0.1, 0, -0.03, true)
    solid(parts, a, o, 0, 0.35)
    // The seal stands in front, with a thick tick
    const X = 1.05, Y = -1.15
    field(n - a, o, a, (u, v, w) => {
      const k = v * 2 * PI
      if (w < 0.36) {
        const len = u * 1.33, first = len < 0.42, t = first ? len / 0.42 : (len - 0.42) / 0.91
        const x = first ? -0.46 + t * 0.3 : -0.16 + t * 0.62, y = first ? 0.02 - t * 0.3 : -0.28 + t * 0.66
        return [X + x + (v - 0.5) * 0.17, Y + y + (w / 0.36 - 0.5) * 0.17, 0.62, 0.5]
      }
      const teeth = 1.02 + 0.06 * Math.abs(sin(k * 9))
      const r = w < 0.66 ? teeth : w < 0.82 ? 0.84 : 0.84 * sqrt(u)
      return [X + cos(k) * r, Y + sin(k) * r, 0.5 + (u - 0.5) * 0.08, 1]
    })
  },

  /** Points along a double spiral, the path of an auger */
  spiral: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const y = (u - 0.5) * 6.4, arm = v < 0.5 ? 0 : PI, k = y * 2.2 + arm
      const r = w < 0.25 ? 0.14 : 0.14 + (w - 0.25) * 1.75
      return [cos(k + (w < 0.25 ? v * 40 : 0)) * r, y, sin(k + (w < 0.25 ? v * 40 : 0)) * r, w > 0.9 ? 1 : 0.08 + w * 0.3]
    }),

  /** A funnel with nothing at the bottom, for pages that do not exist */
  hole: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const r = 0.55 + u * u * 4.2, k = v * 2 * PI + u * 5
      return [cos(k) * r, -3.4 / (r + 0.45) + 1.5 + (w - 0.5) * 0.08, sin(k) * r, u < 0.16 ? 1 : 0.15]
    }),

  /** The message, folded small */
  capsule: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const k = v * 2 * PI, c = 2 * u - 1, s = sqrt(1 - c * c)
      if (w > 0.72) { const q = k, ring = floor(u * 3), r = 1.35 + ring * 0.22; const p = new THREE.Vector3(cos(q) * r, 0, sin(q) * r).applyEuler(new THREE.Euler(0.5 + ring * 0.9, 0, ring)); return [p.x, p.y, p.z, 1] }
      const r = w < 0.5 ? 0.78 : 0.78 * (w / 0.72)
      return [s * cos(k) * r, c * r * 1.35, s * sin(k) * r, 0.5]
    }),

  /** The message on its way */
  signal: (o, n) =>
    field(n, o, 0, (u, v, w) => {
      const k = v * 2 * PI
      if (w < 0.35) return [cos(k) * 0.16 * sqrt(u), -3 + u * 7.5, sin(k) * 0.16 * sqrt(u), 1]
      const ring = floor(u * 7), r = 0.4 + ring * 0.42
      return [cos(k) * r, -1.7 + ring * 0.62 + 0.05 * sin(k * 8), sin(k) * r, ring % 3 === 0 ? 0.5 : 0]
    }),

  /** Water table seen from just above */
  sea: (o, n) =>
    field(n, o, 0, (u, v) => {
      const x = (u - 0.5) * 17, z = (floor(v * 60) / 60 - 0.5) * 11
      return [x, -1.9 + ground(x * 1.3, z * 1.5) * 0.45, z, 0.02 + (x * 3.3 + z * 7.1) % 1 > 0.94 ? 0.5 : 0.02]
    }),

  india: (o, n) => {
    const a = floor(n * (workedIn.length ? 0.96 : 0.985))
    const pts = fromPicture(a, indiaMap.width, indiaMap.height, 2, (c) => {
      const parts = [new Path2D(indiaMap.rest), new Path2D(indiaMap.home)]
      c.fillStyle = c.strokeStyle = '#00f'
      c.lineWidth = 3
      parts.forEach((p) => c.stroke(p))
      // Leaves only the outer half of the line, so no state border shows
      c.globalCompositeOperation = 'destination-out'
      parts.forEach((p) => { c.fill(p); c.lineWidth = 0.6; c.stroke(p) })
      c.globalCompositeOperation = 'destination-over'
      c.globalAlpha = 0.2
      parts.forEach((p) => c.fill(p))
    })
    pts.forEach(([x, y, , w], i) => o.set([(x - indiaMap.width / 2) * mapScale, -(y - indiaMap.height / 2) * mapScale, (w - 0.5) * 0.1, 0.06], i * 4))
    // The base, and every place in workedIn
    const at = ['Rajkot', ...workedIn.filter((name) => name !== 'Rajkot')].map((name) => onMap(...places[name]))
    field(n - a, o, a, (u, v, w) => {
      const first = at.length === 1 || w < 0.6, [x, y] = first ? at[0] : at[1 + floor(u * 997 % 1 * (at.length - 1))]
      const k = v * 2 * PI, r = (first ? 0.1 : 0.05) * sqrt(u)
      return [x + cos(k) * r, y + sin(k) * r, 0.05, 1]
    })
  },
}

const mapScale = 5.6 / indiaMap.height
/** Longitude and latitude to a point on the india shape */
export const onMap = (lon: number, lat: number): [number, number] => {
  const p = toIndia(lon, lat)
  return [(p.x - indiaMap.width / 2) * mapScale, -(p.y - indiaMap.height / 2) * mapScale]
}

/** Picks points from a drawing. More opaque pixels get more points. */
function fromPicture(n: number, w: number, h: number, zoom: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: w * zoom, height: h * zoom }) : new OffscreenCanvas(w * zoom, h * zoom)
  const c = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D
  c.scale(zoom, zoom)
  draw(c)
  const { data } = c.getImageData(0, 0, canvas.width, canvas.height)
  const rnd = random(5), out: [number, number, boolean, number][] = []
  for (let tries = 0; out.length < n && tries < n * 120; tries++) {
    const x = floor(rnd() * canvas.width), y = floor(rnd() * canvas.height), i = (y * canvas.width + x) * 4
    if (data[i + 3] / 255 > rnd()) out.push([(x + rnd()) / zoom, (y + rnd()) / zoom, data[i] > data[i + 2], rnd()])
  }
  while (out.length < n) out.push(out.length ? out[floor(rnd() * out.length)] : [w / 2, h / 2, false, 0])
  return out
}

const cache = new Map<string, Cloud>()

export function shape(name: string, n: number): Cloud {
  let c = cache.get(name)
  if (!c) {
    c = new Float32Array(n * 4)
    ;(makers[name] ?? makers.dust)(c, n)
    shuffle(c, n)
    cache.set(name, c)
  }
  return c
}

/** Has every shape built in the background, the ones of this page first. */
export function prepare(names: string[], n: number) {
  const todo = [...new Set([...names, ...Object.keys(makers)])].filter((name) => makers[name])
  try {
    const worker = new Worker(new URL('./shapes.worker.ts', import.meta.url), { type: 'module' })
    let left = todo.length
    worker.onmessage = (e: MessageEvent<{ name: string; cloud: Cloud }>) => {
      if (!cache.has(e.data.name)) cache.set(e.data.name, e.data.cloud)
      if (--left === 0) worker.terminate()
    }
    worker.postMessage({ names: todo, n })
  } catch { /* Old browser: each shape is built when it is first needed */ }
}

/** Mixes the order, so that points do not travel in blocks. */
function shuffle(c: Cloud, n: number) {
  const rnd = random(99)
  for (let i = n - 1; i > 0; i--) {
    const j = floor(rnd() * (i + 1))
    for (let k = 0; k < 4; k++) { const t = c[i * 4 + k]; c[i * 4 + k] = c[j * 4 + k]; c[j * 4 + k] = t }
  }
}

/** The logo is a file, so it has to be fetched before it can be drawn. */
export async function loadLogo(n: number) {
  const img = new Image()
  img.src = asset('/logo-full-light.svg')
  await img.decode()
  const w = 1050, h = 396, out = new Float32Array(n * 4)
  const pts = fromPicture(n, w, h, 1, (c) => c.drawImage(img, 0, 0, w, h))
  pts.forEach(([x, y, orange, r], i) => out.set([((x - w / 2) / w) * 6.4, (-(y - h / 2) / w) * 6.4, (r - 0.5) * 0.08, orange ? 1 : 0.5], i * 4))
  cache.set('logo', out)
}
