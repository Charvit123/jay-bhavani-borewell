import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { depthAt, stopAt } from '../lib/depth'
import { stage } from '../lib/stage'
import { Icon } from './Icon'

const stops = [
  { depth: '1.5 to 3 m', name: 'Solar foundations', to: '/services/solar-drilling', text: 'Short holes, drilled in their thousands and set out to the pile drawing.' },
  { depth: '2 to 40 m', name: 'Soil investigation', to: '/services/soil-testing', text: 'Samples and field tests tell your engineer what the ground can carry.' },
  { depth: '10 to 200 m', name: 'Mine and core drilling', to: '/services/mining-drilling', text: 'Rock cores come up in sequence, so the deposit is known before digging starts.' },
  { depth: '60 to 300 m', name: 'Water borewells', to: '/services/water-borewells', text: 'Through soil and rock to the fractures that carry water.' },
]

/** The rig from "Rigs on rent" drives onto the ground here, the visitor scrolls and its auger drills. The 3D world reads this section through data-core. */
export function Descent() {
  const ref = useRef<HTMLElement>(null)
  const count = useRef<HTMLElement>(null)
  const [stop, setStop] = useState(-1)

  useEffect(() => {
    const off = stage.onFrame(() => {
        const r = ref.current?.getBoundingClientRect()
        document.documentElement.classList.toggle('drilling', !!r && r.top < stage.vh * 0.5 && r.bottom > stage.vh * 0.6)
        if (!r || r.top > stage.vh || r.bottom < 0) return
        const p = Math.min(1, Math.max(0, -r.top / (r.height - stage.vh)))
        const text = String(Math.round(depthAt(p)))
        if (count.current && count.current.textContent !== text) count.current.textContent = text
        ref.current!.style.setProperty('--d', p.toFixed(4))
        setStop(stopAt(p))
      })
    return () => {
      off()
      document.documentElement.classList.remove('drilling')
    }
  }, [])

  return (
    <section className="descent" ref={ref} data-core aria-labelledby="descent-title">
      {/* Colour and points for each part of the way down */}
      <i className="mark" style={{ top: 0, height: '30%' }} data-beat="rig" data-rig />
      <i className="mark" style={{ top: '40%', height: '8%' }} data-beat="earth" />
      <i className="mark" style={{ top: '58%', height: '18%' }} data-beat="deep" />
      <i className="mark" style={{ top: '88%', height: '12%' }} data-beat="jet" />
      <div className="descent-in">
        <div className="wrap">
          <div className="descent-text">
            <h2 id="descent-title" className={stop < 0 ? 'show' : undefined}>How deep does your project go?</h2>
            {stops.map((s, i) => (
              <div key={s.name} className={i === stop ? 'stop show' : i < stop ? 'stop past' : 'stop'}>
                <p className="stop-depth">{s.depth}</p>
                <h3><Link to={s.to} tabIndex={i === stop ? undefined : -1}>{s.name}<Icon name="arrow" /></Link></h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="gauge" aria-hidden="true"><b ref={count}>0</b> m</p>
        <div className="ruler" aria-hidden="true"><i /></div>
        <p className="descent-note">Typical depths. Drawing not to scale.</p>
      </div>
    </section>
  )
}
