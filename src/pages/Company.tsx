import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Title } from '../components/Title'
import { site } from '../config/site'
import { industries, practice, vendorPapers } from '../data/company'

export function Company() {
  const papers = vendorPapers.filter((p) => p.have || site.reviewMode)
  return (
    <>
      <Title>For companies</Title>
      <div className="wrap page-head">
        <h1>Made for project teams</h1>
        <p className="lead">For EPC contractors, developers, mine operators and consultants who need a drilling partner that fits into their systems.</p>
      </div>
      <section className="wrap sec split top-0">
        <h2>How we run a job</h2>
        <ul className="promises">{practice.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
      </section>
      {papers.length > 0 && (
        <section className="dark">
          <div className="wrap sec split">
            <div>
              <h2>Vendor papers</h2>
              <p className="lead">Everything your purchase team needs to register us. Ask for the set with your enquiry.</p>
            </div>
            <ul className="papers">{papers.map((p) => <li key={p.name}>{p.name}{p.have ? <b className="yes"><Icon name="check" />Yes</b> : <mark className="fill">Do you have this?</mark>}</li>)}</ul>
          </div>
        </section>
      )}
      <section className="wrap sec split">
        <h2>Who we work for</h2>
        <ul className="ind">{industries.map((i) => <li key={i.name}><Link to={i.to}>{i.name}</Link><span>{i.work}</span></li>)}</ul>
      </section>
    </>
  )
}
