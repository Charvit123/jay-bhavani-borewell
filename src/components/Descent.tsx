import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { asset } from '../config/site'
import { depthAt } from '../lib/depth'

const stops = [
  { at: 15, depth: '1.5 to 3 m', name: 'Solar foundations', to: '/services/solar-drilling', text: 'Short holes, drilled in their thousands and set out to the pile drawing.' },
  { at: 33, depth: '2 to 40 m', name: 'Soil investigation', to: '/services/soil-testing', text: 'Samples and field tests tell your engineer what the ground can carry.' },
  { at: 54, depth: '10 to 200 m', name: 'Mine and core drilling', to: '/services/mining-drilling', text: 'Rock cores come up in sequence, so the deposit is known before digging starts.' },
  { at: 78, depth: '60 to 300 m', name: 'Water borewells', to: '/services/water-borewells', text: 'Through soil and rock to the fractures that carry water.' },
]

export function Descent() {
  const ref = useRef<HTMLElement>(null)
  const [metres, setMetres] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const read = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      setMetres(Math.round(depthAt((window.innerHeight * 0.5 - r.top) / r.height)))
    }
    const ask = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [])

  return (
    <section className="descent" ref={ref} aria-labelledby="descent-title">
      <picture>
        <source media="(max-width: 760px)" srcSet={asset('/images/strata-phone.webp')} />
        <img src={asset('/images/strata.webp')} alt="Cut through the ground: soil, clay, sand, gravel, weathered rock, basalt and water-bearing fractures, with a drill rod going down" loading="lazy" />
      </picture>
      <div className="gauge" aria-hidden="true"><b>{metres}</b> m</div>
      <div className="wrap descent-in">
        <h2 id="descent-title">How deep does your project go?</h2>
        {stops.map((s) => (
          <div className="stop" key={s.name} style={{ top: `${s.at}%` }}>
            <p className="stop-depth">{s.depth}</p>
            <h3><Link to={s.to}>{s.name}</Link></h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
      <p className="descent-note">Typical depths. Drawing not to scale.</p>
    </section>
  )
}
