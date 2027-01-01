import { Kinetic } from '../components/Kinetic'
import { Title } from '../components/Title'
import { asset, site } from '../config/site'
import { projects } from '../data/company'
import { indiaMap, toIndia } from '../data/mapShapes'
import { places } from '../data/places'
import { regions } from '../data/regions'

const base = toIndia(...places.Rajkot)

export function Projects() {
  return (
    <>
      <Title>Projects</Title>
      <header className="wrap hero page" data-beat="india">
        <div className="hero-in">
          <Kinetic as="h1">Anywhere in India. Leave it to us.</Kinetic>
          <p className="lead">Our base is Rajkot and our home ground is Gujarat and Madhya Pradesh. The rigs are on wheels, so your site can be in any state.</p>
        </div>
        <span className="base" data-pin><i /><i /><i /><b>Rajkot<small>Our base</small></b></span>
        <svg className="flat-map" viewBox={`-3 -3 ${indiaMap.width + 6} ${indiaMap.height + 6}`} role="img" aria-label="Map of India with our base in Rajkot"><path d={indiaMap.rest} /><path d={indiaMap.home} /><circle cx={base.x} cy={base.y} r="4" /></svg>
      </header>
      {projects.length > 0 ? (
        <section className="wrap sec">
          <h2>Finished work</h2>
          <ul className="proj">
            {projects.map((p) => (
              <li key={p.title}>{p.photo && <img src={asset(p.photo)} alt={p.title} loading="lazy" />}<h3>{p.title}</h3><p>{p.place}, {p.year}</p><p>{p.work}</p><p><b>{p.result}</b></p></li>
            ))}
          </ul>
        </section>
      ) : (
        site.reviewMode && <div className="wrap sec"><h2>Finished work</h2><div className="todo tall">Your project details and photos go here</div></div>
      )}
      <section className="wrap beat" data-beat="strata" data-side="left">
        <div className="half right"><Kinetic>One country, six kinds of ground</Kinetic><p className="lead">The right method depends on where you are. We check your exact location before we give a price.</p>
        <div className="acc">
          {regions.map((r) => <details key={r.name}><summary>{r.name}</summary><p>{r.states}.</p><p><b>Ground:</b> {r.ground.toLowerCase()}.</p><p><b>Usual method:</b> {r.method}.</p></details>)}
        </div>
        </div>
      </section>
      <p className="wrap credit">Map outlines: <a href="https://github.com/datameet/maps">DataMeet India community</a>, CC BY 4.0, simplified.</p>
    </>
  )
}
