/**
 * A beat is a part of the page that owns a shape in the 3D world.
 * These functions turn a scroll position into "from this shape to that one, this far".
 */
export interface Beat { shape: string; top: number; bottom: number }

/** Each beat holds while its middle fills the screen. The change happens in the gap to the next one. */
export function beatAt(beats: Beat[], y: number, vh: number) {
  if (!beats.length) return null
  const mid = y + vh / 2
  const hold = beats.map((b) => {
    const half = Math.min(vh * 0.32, (b.bottom - b.top) / 2)
    return { from: b.top + half, to: b.bottom - half }
  })
  if (mid <= hold[0].to) return { from: 0, to: 0, mix: 0 }
  for (let i = 1; i < beats.length; i++) {
    if (mid < hold[i].from) return { from: i - 1, to: i, mix: (mid - hold[i - 1].to) / (hold[i].from - hold[i - 1].to) }
    if (mid <= hold[i].to) return { from: i, to: i, mix: 0 }
  }
  return { from: beats.length - 1, to: beats.length - 1, mix: 0 }
}

export interface Morph { a: string; b: string; m: number }

/**
 * Moves the morph one step towards the wanted pair of shapes.
 * The points can only travel between two shapes, so an unrelated shape is reached
 * by finishing the current move first and then starting a new one.
 */
export function stepMorph(s: Morph, want: { a: string; b: string; mix: number }, dt: number): Morph {
  // Two neighbours with the same shape: nothing has to fly
  if (want.a === want.b) {
    if (s.a === want.a && (s.m < 0.02 || s.b === s.a)) return { a: s.a, b: s.a, m: 0 }
    if (s.b === want.a && s.m > 0.98) return { a: s.b, b: s.b, m: 0 }
    want = { ...want, mix: 0 }
  }
  const near = (to: number, rate: number) => {
    const m = s.m + (to - s.m) * (1 - Math.exp(-rate * dt))
    return Math.abs(to - m) < 0.004 ? to : m
  }
  if (s.a === want.a && s.b === want.b) return { ...s, m: near(want.mix, 7) }
  if (s.a === want.b && s.b === want.a) return { a: want.a, b: want.b, m: 1 - s.m }
  const at = s.m < 0.02 ? s.a : s.m > 0.98 ? s.b : null
  if (at === null) {
    const end = s.b === want.a || s.b === want.b ? 1 : s.a === want.a || s.a === want.b ? 0 : s.m < 0.5 ? 0 : 1
    return { ...s, m: near(end, 9) }
  }
  if (at === want.a) return { a: want.a, b: want.b, m: 0 }
  if (at === want.b) return { a: want.a, b: want.b, m: 1 }
  const next = want.mix < 0.5 ? want.a : want.b
  return s.a === at && s.b === next ? { ...s, m: near(1, 4) } : { a: at, b: next, m: Math.min(0.03, dt * 2) + 0.02 }
}

/** Angle between two angles, along the shorter way round. */
export function turn(a: number, b: number, k: number) {
  const tau = Math.PI * 2
  return a + ((((b - a) % tau) + tau * 1.5) % tau - Math.PI) * k
}
