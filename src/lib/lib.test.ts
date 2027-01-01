import { expect, test } from 'vitest'
import { site } from '../config/site'
import { regionMap, toMap } from '../data/mapShapes'
import { places, sampleDots, workedIn } from '../data/places'
import { depthAt } from './depth'
import { embankmentBoreholes } from './boreholes'
import { enquiryMessage, whatsappLink } from './enquiry'

test('embankment boreholes: minimum three, then one per km, twice the height', () => {
  expect(embankmentBoreholes(0.5, 8)).toEqual({ count: 3, depth: 16, metres: 48 })
  expect(embankmentBoreholes(4.2, 7.5)).toEqual({ count: 5, depth: 15, metres: 75 })
  expect(embankmentBoreholes(0, 8)).toBeNull()
  expect(embankmentBoreholes(Number.NaN, 8)).toBeNull()
})

test('message leaves out empty and unsure answers', () => {
  expect(enquiryMessage([['Enquiry', 'Water borewells'], ['Depth', 'Not sure'], ['Name', ' Asha '], ['Phone', '']])).toBe('Enquiry: Water borewells\nName: Asha')
})

test('whatsapp link uses an Indian mobile number and encodes line breaks', () => {
  expect(site.whatsapp).toMatch(/^91[6-9]\d{9}$/)
  expect(whatsappLink('+91 98-1', 'a\nb')).toBe('https://wa.me/91981?text=a%0Ab')
})

test('every place is on the map, and every listed name is known', () => {
  for (const [name, at] of Object.entries(places)) {
    const p = toMap(...at)
    expect(p.x > 0 && p.x < regionMap.width && p.y > 0 && p.y < regionMap.height, name).toBe(true)
  }
  for (const n of [...workedIn, ...sampleDots]) expect(places[n], n).toBeDefined()
})

test('depth gauge runs from the surface to 300 m and never goes back up', () => {
  const d = Array.from({ length: 21 }, (_, i) => depthAt(i / 20))
  expect(d[0]).toBe(0)
  expect(d[20]).toBe(300)
  expect(depthAt(-1)).toBe(0)
  expect(d.every((x, i) => i === 0 || x >= d[i - 1])).toBe(true)
})
