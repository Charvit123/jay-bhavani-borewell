import { Link } from 'react-router-dom'
import { Clip } from '../components/Clip'
import { Icon } from '../components/Icon'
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
      <div className="wrap page-head">
        <h1>Services</h1>
        <p className="lead">Drilling and soil investigation for landowners, contractors and project owners across India.</p>
      </div>
      <ul className="wrap svc">
        {services.slice(0, 4).map((s) => (
          <li key={s.slug}>
            <Clip name={s.clip} label={s.clipText} />
            <div>
              <h2><Link to={`/services/${s.slug}`}>{s.name}</Link></h2>
              <p>{s.summary}</p>
              <dl className="mini">{s.facts.slice(0, 2).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <span className="more">See details<Icon name="arrow" /></span>
            </div>
          </li>
        ))}
      </ul>
      <ul className="wrap rows">
        {services.slice(4).map((s) => <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.name}</Link><Icon name="arrow" /></li>)}
        <li><Link to="/rental">Rigs on rent</Link><Icon name="arrow" /></li>
      </ul>
      <section className="wrap sec split" id="additional">
        <div className="stay">
          <h2>Additional services</h2>
          <p className="lead">Smaller jobs, alone or beside a bigger project. Pick all that you need and send one enquiry.</p>
        </div>
        <ul className="picks">
          {additional.map((a) => <li key={a.slug}><Pick slug={a.slug} picks={picks} toggle={toggle}><b>{a.name}</b>{a.text}</Pick></li>)}
        </ul>
      </section>
      <PickBar picks={picks} one="service" many="services" />
    </>
  )
}
