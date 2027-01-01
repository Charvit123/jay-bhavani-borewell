import { Title } from '../components/Title'
import { IndiaMap, WorkMap } from '../components/WorkMap'
import { asset, site } from '../config/site'
import { projects } from '../data/company'
import { regions } from '../data/regions'

export function Projects() {
  return (
    <>
      <Title>Projects</Title>
      <div className="wrap sec place">
        <div>
          <h1>Anywhere in India. Leave it to us.</h1>
          <p className="lead">Our base is Rajkot and our home ground is Gujarat and Madhya Pradesh. The rigs are on wheels, so your site can be in any state.</p>
        </div>
        <IndiaMap />
      </div>
      <section className="mist"><div className="wrap sec"><h2>Gujarat and Madhya Pradesh</h2><WorkMap /></div></section>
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
      <section className="wrap sec split">
        <div><h2>One country, six kinds of ground</h2><p className="lead">The right method depends on where you are. We check your exact location before we give a price.</p></div>
        <div className="acc">
          {regions.map((r) => <details key={r.name}><summary>{r.name}</summary><p>{r.states}.</p><p><b>Ground:</b> {r.ground.toLowerCase()}.</p><p><b>Usual method:</b> {r.method}.</p></details>)}
        </div>
      </section>
      <p className="wrap credit">Map outlines: <a href="https://github.com/datameet/maps">DataMeet India community</a>, CC BY 4.0, simplified.</p>
    </>
  )
}
