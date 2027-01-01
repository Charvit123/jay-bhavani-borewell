import { expect, test } from 'vitest'
import { site } from '../config/site'
import { indiaMap, toIndia } from '../data/mapShapes'
import { places, workedIn } from '../data/places'
import { beatAt, stepMorph, turn, type Morph } from './beats'
import { depthAt, stopAt } from './depth'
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
    const p = toIndia(...at)
    expect(p.x > 0 && p.x < indiaMap.width && p.y > 0 && p.y < indiaMap.height, name).toBe(true)
  }
  for (const n of workedIn) expect(places[n], n).toBeDefined()
})

test('depth gauge runs from the surface to 300 m and never goes back up', () => {
  const d = Array.from({ length: 21 }, (_, i) => depthAt(i / 20))
  expect(d[0]).toBe(0)
  expect(d[20]).toBe(300)
  expect(depthAt(-1)).toBe(0)
  expect(d.every((x, i) => i === 0 || x >= d[i - 1])).toBe(true)
  expect([0, 0.2, 0.4, 0.6, 1].map(stopAt)).toEqual([-1, 0, 1, 2, 3])
})

const beats = [{ shape: 'a', top: 0, bottom: 800 }, { shape: 'b', top: 800, bottom: 1600 }, { shape: 'c', top: 2400, bottom: 2500 }]

test('a beat holds its shape in the middle of the screen and changes in between', () => {
  expect(beatAt([], 0, 800)).toBeNull()
  expect(beatAt(beats, 0, 800)).toEqual({ from: 0, to: 0, mix: 0 })
  expect(beatAt(beats, 400, 800)).toMatchObject({ from: 0, to: 1, mix: 0.5 })
  expect(beatAt(beats, 800, 800)).toEqual({ from: 1, to: 1, mix: 0 })
  expect(beatAt(beats, 9000, 800)).toEqual({ from: 2, to: 2, mix: 0 })
})

test('the morph always arrives, and never jumps between unrelated shapes', () => {
  let s: Morph = { a: 'x', b: 'y', m: 0.4 }
  const want = { a: 'a', b: 'b', mix: 0.3 }
  for (let i = 0; i < 400; i++) {
    const n = stepMorph(s, want, 1 / 60)
    // What is on screen before a change of pair must also be there after it
    const was = s.m < 0.02 ? s.a : s.m > 0.98 ? s.b : null
    if (n.a !== s.a || n.b !== s.b) expect([n.a, n.b]).toContain(was)
    s = n
  }
  expect(s).toMatchObject({ a: 'a', b: 'b' })
  expect(s.m).toBeCloseTo(0.3, 1)
  for (let i = 0; i < 400; i++) s = stepMorph(s, { a: 'z', b: 'z', mix: 0 }, 1 / 60)
  expect(s.m < 0.02 ? s.a : s.b).toBe('z')
})

test('two parts with the same shape keep it still', () => {
  let s: Morph = { a: 'x', b: 'rig', m: 1 }
  for (let i = 0; i <= 60; i++) s = stepMorph(s, { a: 'rig', b: 'rig', mix: i / 60 }, 1 / 60)
  expect(s).toEqual({ a: 'rig', b: 'rig', m: 0 })
})

test('turning between two angles takes the short way', () => {
  const near = (a: number, b: number) => expect(Math.cos(a - b)).toBeCloseTo(1, 5)
  near(turn(0.2, 0.2 + 12 * Math.PI, 0.5), 0.2)
  near(turn(3, -3, 0.5), Math.PI)
  near(turn(1, 2, 1), 2)
})
