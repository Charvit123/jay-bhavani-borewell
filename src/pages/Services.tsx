import { Link } from 'react-router-dom'
import { Film } from '../components/Clip'
import { Icon } from '../components/Icon'
import { Kinetic } from '../components/Kinetic'
import { Pick, PickBar } from '../components/PickList'
import { Title } from '../components/Title'
import { additional } from '../data/additional'
import { services } from '../data/services'
import { usePicks } from '../lib/picks'

export function Services() {
  const { picks, toggle } = usePicks()
  return (
    <>
      <Title>Services</Title>
      <header className="wrap hero page" data-beat="water">
        <div className="hero-in">
          <Kinetic as="h1">What does your site need?</Kinetic>
          <p className="lead">Drilling and soil investigation for landowners, contractors and project owners across India.</p>
        </div>
      </header>
      <ul className="svc">
        {services.slice(0, 4).map((s, i) => (
          <li key={s.slug} data-beat={s.shape} data-side={i % 2 ? 'right' : 'left'}>
            <Link to={`/services/${s.slug}`} className="wrap">
              <Film name={s.clip} label={s.clipText} />
              <div className="svc-text">
                <Kinetic>{s.name}</Kinetic>
                <p>{s.summary}</p>
                <dl className="mini">{s.facts.slice(0, 2).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              </div>
              <span className="go">Open<Icon name="arrow" /></span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="wrap rows">
        {services.slice(4).map((s) => <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.name}</Link><Icon name="arrow" /></li>)}
        <li><Link to="/rental">Rigs on rent</Link><Icon name="arrow" /></li>
      </ul>
      <section className="wrap beat" id="additional" data-beat="strata">
        <Kinetic>Additional services</Kinetic>
        <p className="lead">Smaller jobs, alone or beside a bigger project. Pick all that you need and send one enquiry.</p>
        <ul className="picks">
          {additional.map((a) => <li key={a.slug}><Pick slug={a.slug} picks={picks} toggle={toggle}><b>{a.name}</b>{a.text}</Pick></li>)}
        </ul>
      </section>
      <PickBar picks={picks} one="service" many="services" />
    </>
  )
}
