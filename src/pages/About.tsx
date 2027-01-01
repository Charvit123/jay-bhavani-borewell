import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { Kinetic, LightUp } from '../components/Kinetic'
import { Photos, Record } from '../components/Record'
import { Title } from '../components/Title'
import { site } from '../config/site'

/** The story, one shape for each part */
const story = [
  { shape: 'india', title: 'It starts in Rajkot', text: `${site.companyName} drills for water, tests soil and prepares foundations. Our base is in the middle of Saurashtra, where good water is hard to find.` },
  { shape: 'basalt', title: 'Basalt is a strict teacher', text: 'Hard rock and scarce water leave little room for guesswork. That ground taught us to choose the method for the rock, watch every metre, and write down what comes up.' },
  { shape: 'spiral', title: 'One discipline, any size', text: 'We bring it to a single borewell and to a large plant site. The hole may be two metres deep or three hundred. The care is the same.' },
  { shape: 'rig', title: 'Ready for large projects', text: 'Large projects need more than a rig. They need a planned crew, insured machines and papers ready for a vendor check. We are set up to give you all three.' },
]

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
      <header className="wrap hero page" data-beat="strata">
        <div className="hero-in">
          <p className="guj" lang="gu" data-in>જય ભવાની</p>
          <Kinetic as="h1">We read the ground, so you can build on it.</Kinetic>
        </div>
      </header>
      {story.map((s, i) => (
        <section key={s.title} className={i % 2 ? 'wrap beat tall' : 'wrap beat tall'} data-beat={s.shape} data-side={i % 2 ? 'left' : 'right'}>
          <div className={i % 2 ? 'half right' : 'half'}>
            <Kinetic>{s.title}</Kinetic>
            <p className="lead" data-in>{s.text}</p>
          </div>
        </section>
      ))}
      <div className="wrap"><Record /><Photos /></div>
      <section className="wrap beat" data-beat="papers" data-side="left">
        <div className="half right">
          <Kinetic>What you can hold us to</Kinetic>
          <ul className="promises">{promises.map((p, i) => <li key={p.title} data-in style={{ '--i': i } as CSSProperties}><h3>{p.title}</h3><p>{p.text}</p></li>)}</ul>
        </div>
      </section>
      <section className="wrap beat say" data-beat="india">
        <LightUp>Rooted in Gujarat. Working across India. The rigs are on wheels, so your site can be in any state.</LightUp>
        <Link to="/company" className="more">How we work with large companies<Icon name="arrow" /></Link>
      </section>
    </>
  )
}
