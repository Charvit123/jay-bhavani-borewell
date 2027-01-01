/**
 * The one animation loop. It tracks the screen, the pointer and how far
 * marked parts of the page have travelled, with or without the 3D world.
 */
type Frame = (dt: number, ms: number) => void

const frames = new Set<Frame>()
const resizes = new Set<() => void>()
let last = 0

export const stage = {
  t: 0, vw: 1, vh: 1,
  /** Pointer, -1 to 1 from the middle */
  px: 0, py: 0, pointing: false,
  /** A finger scrolls the page, so it must not also tilt the world */
  mouse: false,
  onFrame(f: Frame) { frames.add(f); return () => { frames.delete(f) } },
  onResize(f: () => void) { resizes.add(f); return () => { resizes.delete(f) } },
}

/** Writes --p, from 0 when the part enters at the bottom to 1 when it leaves at the top. */
function progress() {
  const parts = document.querySelectorAll<HTMLElement>('[data-p]')
  const now = [...parts].map((el) => el.getBoundingClientRect())
  parts.forEach((el, i) => {
    const r = now[i]
    if (r.bottom < -200 || r.top > stage.vh + 200) return
    const p = Math.min(1, Math.max(0, (stage.vh - r.top) / (r.height + stage.vh))).toFixed(3)
    if (el.dataset.p !== p) { el.dataset.p = p; el.style.setProperty('--p', p) }
  })
}

function tick(now: number) {
  const ms = now - last
  last = now
  const dt = Math.min(0.1, ms / 1000)
  stage.t += dt
  progress()
  const range = document.documentElement.scrollHeight - stage.vh
  const done = range > 0 ? (window.scrollY / range).toFixed(4) : '0'
  if (marker && marker.dataset.at !== done) { marker.dataset.at = done; marker.style.setProperty('--done', done) }
  frames.forEach((f) => f(dt, ms))
  requestAnimationFrame(tick)
}

let marker: HTMLElement | null = null
export const setMarker = (el: HTMLElement | null) => { marker = el }

let started = false
export function startStage() {
  if (started) return
  started = true
  const size = () => {
    const w = window.innerWidth, h = document.documentElement.clientHeight
    // Phones change the height while the address bar slides. The world keeps its size then.
    if (w === stage.vw && Math.abs(h - stage.vh) < 130) return
    stage.vw = w
    stage.vh = h
    resizes.forEach((f) => f())
  }
  size()
  window.addEventListener('resize', size)
  const move = (e: PointerEvent) => {
    stage.px = (e.clientX / stage.vw) * 2 - 1
    stage.py = 1 - (e.clientY / stage.vh) * 2
    stage.pointing = true
    stage.mouse = e.pointerType === 'mouse'
  }
  const leave = () => { stage.pointing = false }
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', move, { passive: true })
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') leave() })
  window.addEventListener('pointercancel', leave)
  document.documentElement.addEventListener('pointerleave', leave)
  requestAnimationFrame((t) => { last = t; tick(t) })
}
