import { useState } from 'react'

/** What the visitor ticked in a list, by slug. */
export function usePicks() {
  const [picks, setPicks] = useState<string[]>([])
  const toggle = (slug: string) => setPicks((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]))
  return { picks, toggle }
}
