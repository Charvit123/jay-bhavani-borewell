/** Colour of the world for each shape: background low, background high, cool points, and how the shape sits and turns. */
export interface Look {
  low: string; high: string; cool: string
  /** Resting angle around the vertical axis, and how far it swings. 'turn' keeps it rotating. */
  yaw?: number; swing?: number; turn?: number
  /** Lean towards the viewer */
  pitch?: number
  size?: number
  /** Size on phones, where the whole shape must fit above the text */
  small?: number
  /** Top and bottom of the survey plane that passes through the shape */
  scan?: [number, number]
  /** Keep in the middle on wide screens instead of beside the text */
  centre?: boolean
  /** Fills the screen behind the text */
  wide?: boolean
}

const night = { low: '#03181f', high: '#0a3b47', cool: '#4fd2e0' }
const umber = { low: '#200d08', high: '#65280f', cool: '#ffb98a' }
const rock = { low: '#110d24', high: '#33265f', cool: '#a99cff' }
const aqua = { low: '#01222e', high: '#006478', cool: '#62f0ff' }
const dusk = { low: '#0d1230', high: '#433063', cool: '#86a8ff' }

export const looks: Record<string, Look> = {
  logo: { ...night, centre: true },
  dust: { ...night, wide: true },
  site: { ...night, yaw: 0.62, swing: 0.3, pitch: 0.34, size: 0.9, small: 0.88, scan: [1.9, -2.6] },
  water: { ...aqua, yaw: -0.3, swing: 0.35, pitch: 0.16 },
  soil: { ...umber, yaw: 0.2, swing: 0.5, pitch: 0.14 },
  solar: { ...dusk, yaw: -0.55, swing: 0.25, pitch: 0.3, size: 0.8, small: 0.64 },
  mine: { low: '#1d0c14', high: '#5c2138', cool: '#ff9fa8', turn: 0.12, pitch: 0.62, size: 0.84, small: 0.9 },
  rig: { ...night, yaw: 0.45, swing: 0.3, pitch: 0.08, size: 0.94, small: 0.74 },
  oil: { low: '#0d1513', high: '#234a3c', cool: '#8fe6b8', turn: 0.14, pitch: 0.1, size: 0.84, small: 0.92 },
  strata: { ...umber, yaw: 0.3, swing: 0.25, pitch: 0.3, size: 0.62 },
  basalt: { ...rock, turn: 0.1, pitch: 0.38 },
  papers: { low: '#04191c', high: '#0d4a4a', cool: '#7fe9dc', yaw: -0.16, swing: 0.16, pitch: 0.02, small: 0.95, scan: [2.4, -2.6] },
  spiral: { ...rock, turn: 0.5, pitch: 0.1 },
  hole: { ...rock, turn: 0.25, pitch: 0.35, centre: true },
  capsule: { ...night, turn: 0.9, centre: true },
  signal: { low: '#03261c', high: '#0a6a4b', cool: '#7dffc4', turn: 0.4, centre: true, small: 0.84 },
  sea: { ...aqua, wide: true, pitch: 0.1, swing: 0.04 },
  earth: { ...umber, wide: true },
  deep: { ...rock, wide: true },
  jet: { ...aqua, turn: 0.2 },
  india: { ...night, yaw: 0, swing: 0.12, size: 1, small: 0.98 },
}

export const look = (name: string) => looks[name] ?? looks.dust
