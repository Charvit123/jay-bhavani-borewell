import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Btn } from '../components/Btn'
import { Descent } from '../components/Descent'
import { Icon } from '../components/Icon'
import { Kinetic, LightUp } from '../components/Kinetic'
import { Photos, Record } from '../components/Record'
import { Title } from '../components/Title'
import { site } from '../config/site'
import { steps, vendorPapers } from '../data/company'
import { services } from '../data/services'

const proof = [
  { title: 'Registered, and easy to check', text: `GSTIN ${site.gstin}. Look us up on the GST portal before you call.` },
  { title: 'Insured crew and machines', text: 'Ask for the insurance papers with your enquiry.' },
  { title: 'Vendor papers ready', text: `${vendorPapers.filter((p) => p.have).length} documents that purchase teams ask for, ready to send.` },
  { title: 'One base, all of India', text: 'Our rigs are on wheels. We start from Rajkot and work in any state.' },
]

const jobs = [
  ...services.slice(0, 4).map((s) => ({ to: `/services/${s.slug}`, name: s.name, text: s.headline, shape: s.shape, depth: s.facts[0][1] })),
  ...services.slice(4).map((s) => ({ to: `/services/${s.slug}`, name: s.name, text: s.headline, shape: s.shape, depth: null })),
  { to: '/rental', name: 'Rigs on rent', text: 'Your project. Our machines.', shape: 'rig', depth: null },
]

export function Home() {
  return (
    <>
      <Title>Borewells, soil testing and foundation drilling</Title>
      <section className="hero" data-beat="site">
        <div className="wrap hero-in">
          <Kinetic as="h1">Every big project starts below ground.</Kinetic>
          <p className="lead">Borewells, soil investigation and foundation drilling for industry, infrastructure and energy. Based in Rajkot, working across India.</p>
          <Btn to="/services">Our services</Btn>
        </div>
        <p className="cue" aria-hidden="true"><i />Scroll to drill</p>
      </section>

      <section className="wrap beat say" data-beat="strata">
        <LightUp>The ground decides what a project costs. We tell you the truth about it before you commit.</LightUp>
      </section>

      <section className="wrap beat" data-beat="papers" data-side="left">
        <ul className="proof">
          {proof.map((p, i) => <li key={p.title} data-in style={{ '--i': i } as CSSProperties}><span className="tick"><Icon name="check" size={26} /></span><h3>{p.title}</h3><p>{p.text}</p></li>)}
        </ul>
      </section>

      <section aria-labelledby="work">
        <div className="wrap jobs-title">
          <h2 id="work">What we do</h2>
          <p className="lead">Six main services, and eleven smaller ones listed under <Link to="/services#additional">additional services</Link>.</p>
        </div>
        <ul className="jobs">
          {jobs.map((j, i) => (
            <li key={j.to} className={i % 2 ? 'beat' : 'beat flip'} data-beat={j.shape} data-side={i % 2 ? 'right' : 'left'}>
              <Link to={j.to} className="wrap job">
                <Kinetic as="h3">{j.name}</Kinetic>
                <p className="lead">{j.text}</p>
                {j.depth && <p className="job-depth">{j.depth} <span>typical depth</span></p>}
                <span className="go">Open<Icon name="arrow" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Descent />

      <section className="wrap beat" data-beat="spiral" data-side="left">
        <div className="half right">
          <Kinetic>From first call to final log</Kinetic>
          <ol className="steps" data-p>{steps.map((s, i) => <li key={s.title} data-in style={{ '--i': i } as CSSProperties}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div>
      </section>

      <section className="wrap beat" data-beat="basalt">
        <div className="half">
          <Kinetic>Who we are</Kinetic>
          <p className="lead">{site.companyName} is a drilling and soil investigation company from Rajkot. We work for the people who carry the risk of a project: the plant owner, the contractor, the engineer who signs the drawing.</p>
          <p className="lead">They need a crew that arrives ready, follows the site’s rules and reports what it finds, good or bad. That is the company we run.</p>
          <Link to="/about" className="more">Our story<Icon name="arrow" /></Link>
        </div>
      </section>
      <div className="wrap"><Record /><Photos /></div>
    </>
  )
}
