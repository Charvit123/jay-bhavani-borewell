/** Share of the scroll where each depth in metres is reached. The drawing is not to scale. */
const scale: [number, number][] = [[0, 0], [0.12, 0], [0.28, 3], [0.48, 40], [0.72, 200], [0.96, 300], [1, 300]]

export function depthAt(share: number) {
  const s = Math.min(1, Math.max(0, share))
  const i = Math.max(1, scale.findIndex(([at]) => at >= s))
  const [a, da] = scale[i - 1]
  const [b, db] = scale[i]
  return da + ((s - a) / (b - a)) * (db - da)
}

/** Which service is being shown, or -1 for the question at the start. */
export const stopAt = (share: number) => [0.16, 0.34, 0.55, 0.77].filter((at) => share >= at).length - 1
