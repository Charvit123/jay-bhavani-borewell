/** Share of the section height where each depth in metres is reached. The drawing is not to scale. */
const scale: [number, number][] = [[0, 0], [0.14, 3], [0.36, 40], [0.6, 120], [0.9, 300], [1, 300]]

export function depthAt(share: number) {
  const s = Math.min(1, Math.max(0, share))
  const i = Math.max(1, scale.findIndex(([at]) => at >= s))
  const [a, da] = scale[i - 1]
  const [b, db] = scale[i]
  return da + ((s - a) / (b - a)) * (db - da)
}
