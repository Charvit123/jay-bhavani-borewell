import { Link } from 'react-router-dom'
import { Btn } from '../components/Btn'
import { Film } from '../components/Clip'
import { Icon } from '../components/Icon'
import { Kinetic } from '../components/Kinetic'
import { Pick, PickBar } from '../components/PickList'
import { Title } from '../components/Title'
import { additional } from '../data/additional'
import { services } from '../data/services'
import { usePicks } from '../lib/picks'

/** The two that stand apart from the drilling services: a client sector and the machines themselves */
const spots = [
  ...services.slice(4).map((s) => ({ to: `/services/${s.slug}`, name: s.name, text: s.headline, shape: s.shape, points: s.scope.slice(0, 4).map((x) => x.title), action: 'See site services' })),
  { to: '/rental', name: 'Rigs on rent', text: 'Your project. Our machines.', shape: 'rig', points: ['By the day, the month or the metre', 'With our operator or without', 'Rigs for soil and for rock', 'Field test sets too'], action: 'See the machines' },
]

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
        {services.slice(0, 4).map((s) => (
          <li key={s.slug} data-beat={s.shape} data-fit="0.86">
            <Link to={`/services/${s.slug}`} className="wrap">
              <div className="svc-text">
                <Kinetic>{s.name}</Kinetic>
                <p>{s.summary}</p>
                <div className="svc-row">
                  <dl className="mini">{s.facts.slice(0, 2).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                  <span className="go">Open<Icon name="arrow" /></span>
                </div>
              </div>
              <Film name={s.clip} label={s.clipText} />
            </Link>
          </li>
        ))}
      </ul>
      <ul className="spots">
        {spots.map((s) => (
          <li key={s.to} data-beat={s.shape} data-fit="0.94">
            <div className="wrap">
              <div className="spot" data-in>
                <Kinetic>{s.name}</Kinetic>
                <p className="lead">{s.text}</p>
                <ul>{s.points.map((p) => <li key={p}><Icon name="check" size={20} />{p}</li>)}</ul>
                <Btn to={s.to}>{s.action}</Btn>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <section className="wrap beat" id="additional" data-beat="strata" data-quiet>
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
