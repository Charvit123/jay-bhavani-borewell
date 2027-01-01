import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { asset } from '../config/site'
import { motionOn } from '../lib/motion'
import { startStage } from '../lib/stage'
import { world } from '../world/handle'

const SEEN = 'seen-intro'
const seen = () => {
  try { return sessionStorage.getItem(SEEN) === '1' } catch { return false }
}

/** After the points have written the logo it turns solid, then it glides into the top bar. Times in ms. */
const SOLID = 850, GLIDE = 1100

/** Starts the 3D world. On the first page of a visit it also plays the opening, which a tap skips. */
export function Intro() {
  const [phase, setPhase] = useState<'write' | 'solid' | 'glide' | 'off'>(() => (seen() || !motionOn() ? 'off' : 'write'))
  const logo = useRef<HTMLDivElement>(null)

  // Before the first paint, or the page would flash
  useLayoutEffect(() => { if (phase === 'write') document.documentElement.classList.add('opened', 'opening', 'gliding') }, [phase])

  useEffect(() => {
    startStage()
    const root = document.documentElement
    const first = !seen() && motionOn()
    let gone = !first, dropped = false
    const timers: number[] = []
    const later = (f: () => void, ms: number) => timers.push(window.setTimeout(f, ms))
    const canvas = document.createElement('canvas')
    canvas.className = 'world'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.prepend(canvas)

    const glide = () => {
      if (gone) return
      gone = true
      timers.forEach(clearTimeout)
      try { sessionStorage.setItem(SEEN, '1') } catch { /* private mode */ }
      world.current?.begin()
      // Lands exactly on the name in the top bar. The full logo is the same drawing with the machines above it.
      const from = logo.current?.getBoundingClientRect(), to = document.querySelector('.top .logo img')?.getBoundingClientRect()
      if (from && to && from.width) {
        const s = to.width / from.width
        logo.current!.style.transform = `translate(${to.left - from.left}px, ${to.bottom - from.top - from.height * s}px) scale(${s})`
      }
      setPhase('glide')
      root.classList.remove('opening')
      later(() => { root.classList.remove('gliding'); setPhase('off') }, GLIDE)
    }
    const solid = () => {
      setPhase('solid')
      later(glide, SOLID)
    }
    if (first) {
      later(solid, 5000)
      window.addEventListener('pointerdown', glide, { once: true })
      window.addEventListener('keydown', glide, { once: true })
    }

    import('../world/world')
      .then(({ createWorld }) => createWorld(canvas))
      .then((w) => {
        if (dropped) return w.dispose()
        world.current = w
        root.classList.add('live')
        if (gone) return w.begin()
        // A slow phone gets the whole drawing too, only later
        w.written.then(() => { if (!gone) { timers.forEach(clearTimeout); solid() } })
      })
      .catch((e) => {
        console.warn(e)
        // No 3D support. The tinted background in the stylesheet takes over.
        root.classList.add('flat')
        if (!gone) solid()
      })
    return () => {
      dropped = true
      timers.forEach(clearTimeout)
      window.removeEventListener('pointerdown', glide)
      window.removeEventListener('keydown', glide)
      root.classList.remove('opening', 'gliding')
      world.current?.dispose()
      world.current = null
      canvas.remove()
    }
  }, [])

  if (phase === 'off') return null
  return (
    <div className={`intro ${phase}`} aria-hidden="true">
      <div className="intro-logo" ref={logo}>
        <img src={asset('/logo-full-light.svg')} width="1050" height="396" alt="" />
        <i style={{ maskImage: `url(${asset('/logo-full-light.svg')})`, WebkitMaskImage: `url(${asset('/logo-full-light.svg')})` }} />
      </div>
    </div>
  )
}
