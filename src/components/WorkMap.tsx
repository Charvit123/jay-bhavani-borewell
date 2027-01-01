import { site } from '../config/site'
import { indiaMap, regionMap, toMap } from '../data/mapShapes'
import { places, sampleDots, workedIn } from '../data/places'

const base = toMap(...places.Rajkot)

export function WorkMap() {
  const sample = workedIn.length === 0 && site.reviewMode
  const dots = (sample ? sampleDots : workedIn).filter((n) => places[n] && n !== 'Rajkot')
  return (
    <figure className="map">
      <svg viewBox={`-14 -14 ${regionMap.width + 28} ${regionMap.height + 28}`} role="img" aria-label={`Map of Gujarat and Madhya Pradesh with our base in Rajkot${!sample && dots.length ? ` and work in ${dots.join(', ')}` : ''}`}>
        <path className="st guj" d={regionMap.gujarat} />
        <path className="st mp" d={regionMap.madhyaPradesh} />
        <text className="st-name out" x={95} y={398}>Gujarat</text>
        <text className="st-name" x={545} y={265}>Madhya Pradesh</text>
        {dots.map((n, i) => {
          const p = toMap(...places[n])
          return (
            <g key={n} className="dot" transform={`translate(${p.x} ${p.y})`}>
              <circle className="halo" r="8" style={{ animationDelay: `${(i % 5) * 0.5}s` }} /><circle r="6.5" />
              {!sample && <title>{n}</title>}
            </g>
          )
        })}
        <g transform={`translate(${base.x} ${base.y})`}>
          <path className="pin" d="M0 0c-9-10-15-17-15-25a15 15 0 0 1 30 0C15-17 9-10 0 0Z" /><circle cy="-25" r="5.5" fill="#fff" />
          <text className="pin-name" y="26">Rajkot</text>
        </g>
      </svg>
      <figcaption>
        {sample && <p><mark className="fill">These dots are samples, not real jobs. Send the real places, or list them in src/data/places.ts.</mark></p>}
        <p className="map-key"><span><i className="k-pin" />Our base</span>{dots.length > 0 && <span><i className="k-dot" />Where we have worked</span>}</p>
      </figcaption>
    </figure>
  )
}

export function IndiaMap() {
  return (
    <svg className="india" viewBox={`0 0 ${indiaMap.width} ${indiaMap.height}`} role="img" aria-label="Map of India with Gujarat and Madhya Pradesh highlighted">
      <path className="in-rest" d={indiaMap.rest} /><path className="in-home" d={indiaMap.home} />
    </svg>
  )
}
