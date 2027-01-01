import { Link } from 'react-router-dom'
import { Clip } from '../components/Clip'
import { Icon } from '../components/Icon'
import { Photos, Record } from '../components/Record'
import { Title } from '../components/Title'
import { IndiaMap } from '../components/WorkMap'
import { site } from '../config/site'

const promises = [
  { title: 'We say what we find', text: 'If the ground is poor or the well is dry, you hear it from us the same day, with the log to show for it.' },
  { title: 'We price what we can see', text: 'The offer states what is included, what is not, and what would change the price. No surprises on the last bill.' },
  { title: 'We arrive ready', text: 'Access, utilities and permissions are checked before the rig leaves the yard, so your site team is not kept waiting.' },
  { title: 'We follow your rules', text: 'Induction, permits and protective equipment come before the first metre.' },
  { title: 'We leave the site clean', text: 'Wells are capped, pits are filled and the ground is handed back in order.' },
]

export function About() {
  return (
    <>
      <Title>About us</Title>
      <header className="banner">
        <Clip name="mining" eager label="Visualisation: a rig drills on a bench above an open pit, with trays of rock core in front" />
        <div className="wrap banner-in"><h1>We read the ground, so you can build on it.</h1></div>
      </header>
      <section className="wrap sec split">
        <div><p className="guj" lang="gu">જય ભવાની</p><p className="guj-note">Jay Bhavani, the name we work under</p></div>
        <div>
          <p className="lead">{site.companyName} drills for water, tests soil and prepares foundations. Our base is Rajkot, in the middle of Saurashtra, where hard basalt and scarce water leave little room for guesswork.</p>
          <p className="lead">That ground taught us how to work: choose the method for the rock, watch every metre, and write down what comes up. We bring the same discipline to a single borewell and to a plant site with thousands of holes.</p>
          <p className="lead">Large projects need more than a rig. They need a planned crew, insured machines, daily numbers and papers that pass a vendor check. We are set up to give you all four.</p>
        </div>
      </section>
      <section className="wrap"><Record /><Photos /></section>
      <section className="wrap sec split">
        <h2>What you can hold us to</h2>
        <ul className="promises">{promises.map((p) => <li key={p.title}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
      </section>
      <section className="mist">
        <div className="wrap sec place">
          <div>
            <h2>Rooted in Gujarat. Working across India.</h2>
            <p className="lead">Gujarat and Madhya Pradesh are home ground. The rigs are on wheels, so your site can be in any state.</p>
            <Link to="/company" className="more">How we work with large companies<Icon name="arrow" /></Link>
          </div>
          <IndiaMap />
        </div>
      </section>
    </>
  )
}
