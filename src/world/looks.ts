/** Colour of the world for each shape: background low, background high, cool points, and how the shape sits and turns. */
export interface Look {
  low: string; high: string; cool: string
  /** Resting angle around the vertical axis, and how far it swings. 'turn' keeps it rotating. */
  yaw?: number; swing?: number; turn?: number
  /** Lean towards the viewer */
  pitch?: number
  size?: number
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
  surface: { ...night, wide: true, pitch: 0.12, swing: 0.05 },
  water: { ...aqua, yaw: -0.3, swing: 0.35, pitch: 0.16 },
  soil: { ...umber, yaw: 0.2, swing: 0.5, pitch: 0.14 },
  solar: { ...dusk, yaw: -0.55, swing: 0.25, pitch: 0.3, size: 0.9 },
  mine: { low: '#1d0c14', high: '#5c2138', cool: '#ff9fa8', turn: 0.12, pitch: 0.62 },
  rig: { ...night, yaw: -0.5, swing: 0.4, pitch: 0.06 },
  oil: { low: '#0d1513', high: '#234a3c', cool: '#8fe6b8', turn: 0.14, pitch: 0.1 },
  strata: { ...umber, yaw: 0.3, swing: 0.25, pitch: 0.3 },
  basalt: { ...rock, turn: 0.1, pitch: 0.38 },
  cores: { ...umber, yaw: 0.35, swing: 0.2, pitch: 0.2 },
  spiral: { ...rock, turn: 0.5, pitch: 0.1 },
  hole: { ...rock, turn: 0.25, pitch: 0.35, centre: true },
  capsule: { ...night, turn: 0.9, centre: true },
  signal: { low: '#03261c', high: '#0a6a4b', cool: '#7dffc4', turn: 0.4, centre: true },
  sea: { ...aqua, wide: true, pitch: 0.1, swing: 0.04 },
  earth: { ...umber, wide: true },
  deep: { ...rock, wide: true },
  jet: { ...aqua, turn: 0.2 },
  india: { ...night, yaw: 0, swing: 0.22 },
}

export const look = (name: string) => looks[name] ?? looks.dust
