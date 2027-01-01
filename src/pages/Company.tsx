import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Kinetic } from '../components/Kinetic'
import { Title } from '../components/Title'
import { site } from '../config/site'
import { industries, practice, vendorPapers } from '../data/company'

export function Company() {
  const papers = vendorPapers.filter((p) => p.have || site.reviewMode)
  return (
    <>
      <Title>For companies</Title>
      <header className="wrap hero page" data-beat="rig">
        <div className="hero-in">
          <Kinetic as="h1">Made for project teams</Kinetic>
          <p className="lead">For EPC contractors, developers, mine operators and consultants who need a drilling partner that fits into their systems.</p>
        </div>
      </header>
      <section className="wrap beat" data-beat="spiral" data-side="left">
        <div className="half right">
          <Kinetic>How we run a job</Kinetic>
          <ul className="promises">{practice.map((p, i) => <li key={p.title} data-in style={{ '--i': i } as CSSProperties}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
        </div>
      </section>
      {papers.length > 0 && (
        <section className="wrap beat" data-beat="papers">
          <div className="half">
            <Kinetic>Vendor papers</Kinetic>
            <p className="lead">The papers we hold, for your purchase team. Ask for the set with your enquiry.</p>
            <ul className="papers">{papers.map((p, i) => <li key={p.name} data-in style={{ '--i': i } as CSSProperties}>{p.name}{p.have ? <b className="yes"><Icon name="check" />Yes</b> : <mark className="fill">Do you have this?</mark>}</li>)}</ul>
          </div>
        </section>
      )}
      <section className="wrap beat" data-beat="solar" data-side="left">
        <div className="half right">
          <Kinetic>Who we work for</Kinetic>
          <ul className="ind">{industries.map((i) => <li key={i.name} data-in><Link to={i.to}>{i.name}</Link><span>{i.work}</span></li>)}</ul>
        </div>
      </section>
    </>
  )
}
