import { Link } from 'react-router-dom'
import { Clip } from '../components/Clip'
import { Descent } from '../components/Descent'
import { Icon } from '../components/Icon'
import { Photos, Record } from '../components/Record'
import { Title } from '../components/Title'
import { site } from '../config/site'
import { steps, vendorPapers } from '../data/company'
import { services } from '../data/services'

const proof = [
  { title: 'Registered, and easy to check', text: `GSTIN ${site.gstin}. Look us up on the GST portal before you call.` },
  { title: 'Insured crew and machines', text: 'Cover is in place before a rig leaves the yard. Ask us for the certificate.' },
  { title: 'Vendor papers ready', text: `${vendorPapers.filter((p) => p.have).length} documents that purchase teams ask for, ready to send.` },
  { title: 'Every hole on record', text: 'Depth, ground and photographs are logged against each hole number.' },
]

const tiles = [
  ...services.slice(0, 4).map((s) => ({ to: `/services/${s.slug}`, name: s.name, text: s.headline, clip: s.clip, label: s.clipText })),
  { to: '/rental', name: 'Rigs on rent', text: 'Your project. Our machines.', clip: 'rental' as const, label: 'Visualisation: light moves over a truck-mounted drilling rig in a dark studio' },
]

export function Home() {
  return (
    <>
      <Title>Borewells, soil testing and foundation drilling</Title>
      <section className="hero">
        <Clip name="hero" eager label="Visualisation: a truck-mounted rig drills at sunrise, with dust rising from the hole" />
        <div className="wrap hero-in">
          <h1>Every big project starts below ground.</h1>
          <p>Borewells, soil investigation and foundation drilling for industry, infrastructure and energy. Based in Rajkot, working across India.</p>
          <Link to="/services" className="btn">Our services<Icon name="arrow" /></Link>
        </div>
      </section>

      <section className="wrap sec trust">
        <h2>The ground decides what a project costs. We tell you the truth about it before you commit.</h2>
        <ul className="proof">{proof.map((p) => <li key={p.title}><Icon name="check" size={26} /><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
      </section>

      <section className="tiles-sec" aria-labelledby="work">
        <div className="wrap head"><h2 id="work">What we do</h2></div>
        <ul className="tiles">
          {tiles.map((t) => (
            <li key={t.to}>
              <Clip name={t.clip} label={t.label} />
              <div className="tile-text"><h3><Link to={t.to}>{t.name}</Link></h3><p>{t.text}</p></div>
              <span className="go"><Icon name="arrow" /></span>
            </li>
          ))}
        </ul>
        <ul className="wrap rows">
          <li><Link to="/services/oil-gas-sites">Oil and gas site services</Link><Icon name="arrow" /></li>
          <li><Link to="/services#additional">Additional services</Link><Icon name="arrow" /></li>
        </ul>
      </section>

      <Descent />

      <section className="wrap sec split">
        <h2>From first call to final log</h2>
        <ol className="steps">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>

      <section className="about-home">
        <div className="wrap sec">
          <div className="split">
            <h2>Who we are</h2>
            <div>
              <p className="lead">{site.companyName} is a drilling and soil investigation company from Rajkot. We work for the people who carry the risk of a project: the plant owner, the contractor, the engineer who signs the drawing.</p>
              <p className="lead">They need a crew that arrives ready, follows the site’s rules and reports what it finds, good or bad. That is the company we run.</p>
              <Link to="/about" className="more">About us<Icon name="arrow" /></Link>
            </div>
          </div>
          <Record />
          <Photos />
        </div>
      </section>
    </>
  )
}
