/**
 * First estimate for high embankments on bridge approaches, from IRC:75-2015:
 * at least 3 boreholes up to 1 km, about one per km beyond that,
 * each to twice the embankment height.
 */
export function embankmentBoreholes(lengthKm: number, heightM: number) {
  if (!(lengthKm > 0) || !(heightM > 0)) return null
  const count = lengthKm <= 1 ? 3 : Math.max(3, Math.ceil(lengthKm))
  const depth = Math.round(heightM * 2 * 10) / 10
  return { count, depth, metres: Math.round(count * depth * 10) / 10 }
}
