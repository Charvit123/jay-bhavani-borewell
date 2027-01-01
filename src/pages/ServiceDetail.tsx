import type { CSSProperties } from 'react'
import { useParams } from 'react-router-dom'
import { Btn } from '../components/Btn'
import { Film } from '../components/Clip'
import { EmbankmentTool } from '../components/EmbankmentTool'
import { Icon } from '../components/Icon'
import { Kinetic } from '../components/Kinetic'
import { Title } from '../components/Title'
import { services } from '../data/services'
import { NotFound } from './NotFound'

export function ServiceDetail() {
  const { slug } = useParams()
  const s = services.find((x) => x.slug === slug)
  if (!s) return <NotFound />
  return (
    <>
      <Title>{s.name}</Title>
      <header className="wrap hero page" data-beat={s.shape}>
        <div className="hero-in">
          <Kinetic as="h1">{s.name}</Kinetic>
          <p className="lead">{s.headline} {s.summary}</p>
          <Btn to={`/contact?service=${s.slug}`}>Enquire about this</Btn>
        </div>
      </header>
      <dl className="wrap facts">{s.facts.map(([k, v], i) => <div key={k} data-in style={{ '--i': i } as CSSProperties}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="wrap wide" data-beat="dust"><Film name={s.clip} label={s.clipText} /></div>
      <section className="wrap beat" data-beat="strata" data-side="left">
        <div className="half right">
          <Kinetic>What we do</Kinetic>
          <ul className="promises">{s.scope.map((x, i) => <li key={x.title} data-in style={{ '--i': i } as CSSProperties}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul>
        </div>
      </section>
      {s.tests && (
        <section className="wrap sec" data-beat="earth">
          <Kinetic>Tests and standards</Kinetic>
          <ul className="tests">{s.tests.map((t) => <li key={t.name} data-in><h3>{t.name}</h3><span>{t.code}</span><p>{t.use}</p></li>)}</ul>
        </section>
      )}
      {s.slug === 'soil-testing' && <div className="wrap"><EmbankmentTool /></div>}
      <section className="wrap beat" data-beat="papers" data-quiet>
        <div className="pair">
          <div><Kinetic>What you receive</Kinetic><ul className="ticks">{s.receive.map((x) => <li key={x} data-in><Icon name="check" />{x}</li>)}</ul></div>
          <div><Kinetic>What we need from you</Kinetic><ul className="ticks">{s.needFromYou.map((x) => <li key={x} data-in>{x}</li>)}</ul></div>
        </div>
      </section>
    </>
  )
}
