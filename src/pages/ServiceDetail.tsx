import { Link, useParams } from 'react-router-dom'
import { Clip } from '../components/Clip'
import { EmbankmentTool } from '../components/EmbankmentTool'
import { Icon } from '../components/Icon'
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
      <header className="banner" key={s.slug}>
        <Clip name={s.clip} label={s.clipText} eager />
        <div className="wrap banner-in"><h1>{s.name}</h1><p>{s.headline}</p></div>
      </header>
      <section className="wrap sec intro">
        <p className="lead">{s.summary}</p>
        <dl className="facts">{s.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <Link to={`/contact?service=${s.slug}`} className="btn">Enquire about this<Icon name="arrow" /></Link>
      </section>
      <section className="mist">
        <div className="wrap sec split">
          <h2>What we do</h2>
          <ul className="promises">{s.scope.map((x) => <li key={x.title}><h3>{x.title}</h3><p>{x.text}</p></li>)}</ul>
        </div>
      </section>
      {s.tests && (
        <section className="wrap sec">
          <h2>Tests and standards</h2>
          <ul className="tests">{s.tests.map((t) => <li key={t.name}><h3>{t.name}</h3><span>{t.code}</span><p>{t.use}</p></li>)}</ul>
        </section>
      )}
      {s.slug === 'soil-testing' && <div className="wrap"><EmbankmentTool /></div>}
      <section className="wrap sec pair">
        <div><h2>What you receive</h2><ul className="ticks">{s.receive.map((x) => <li key={x}><Icon name="check" />{x}</li>)}</ul></div>
        <div><h2>What we need from you</h2><ul className="ticks plain">{s.needFromYou.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>
    </>
  )
}
