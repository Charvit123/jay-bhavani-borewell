import { useEffect, useState } from 'react'
import { motionOn } from '../lib/motion'
import { stage, startStage } from '../lib/stage'
import { world } from '../world/handle'

const SEEN = 'seen-intro'
const seen = () => {
  try { return sessionStorage.getItem(SEEN) === '1' } catch { return false }
}

/** Starts the 3D world. On the first page of a visit it also plays the opening, which a tap skips. */
export function Intro() {
  const [phase, setPhase] = useState<'on' | 'leaving' | 'off'>(() => (seen() || !motionOn() ? 'off' : 'on'))
  const [metres, setMetres] = useState(0)

  useEffect(() => {
    startStage()
    const first = !seen() && motionOn()
    let gone = false, timer = 0
    const canvas = document.createElement('canvas')
    canvas.className = 'world'
    canvas.setAttribute('aria-hidden', 'true')
    document.body.prepend(canvas)

    const leave = () => {
      if (gone) return
      gone = true
      clearTimeout(timer)
      try { sessionStorage.setItem(SEEN, '1') } catch { /* private mode */ }
      world.current?.begin()
      setPhase((p) => (p === 'off' ? p : 'leaving'))
      window.setTimeout(() => setPhase('off'), 700)
    }
    if (first) {
      document.documentElement.classList.add('opening')
      timer = window.setTimeout(leave, 4500)
      window.addEventListener('pointerdown', leave, { once: true })
      window.addEventListener('keydown', leave, { once: true })
    } else gone = true

    let off = () => {}
    if (first) {
      const t0 = stage.t
      off = stage.onFrame(() => setMetres(Math.min(300, Math.round((1 - Math.exp(-(stage.t - t0) * 1.3)) * 306))))
    }
    let dropped = false
    import('../world/world')
      .then(({ createWorld }) => createWorld(canvas))
      .then((w) => {
        if (dropped) return w.dispose()
        world.current = w
        document.documentElement.classList.add('live')
        if (gone) w.begin()
        else {
          clearTimeout(timer)
          timer = window.setTimeout(leave, 2300)
        }
      })
      .catch(() => {
        // No 3D support. The tinted background in the stylesheet takes over.
        document.documentElement.classList.add('flat')
        leave()
      })
    return () => {
      dropped = true
      off()
      clearTimeout(timer)
      window.removeEventListener('pointerdown', leave)
      window.removeEventListener('keydown', leave)
      world.current?.dispose()
      world.current = null
      canvas.remove()
    }
  }, [])

  useEffect(() => { if (phase !== 'on') document.documentElement.classList.remove('opening') }, [phase])

  if (phase === 'off') return null
  return (
    <div className={`intro ${phase}`} aria-hidden="true">
      <p className="intro-depth"><b>{metres}</b> m</p>
      <i style={{ transform: `scaleX(${metres / 300})` }} />
    </div>
  )
}
