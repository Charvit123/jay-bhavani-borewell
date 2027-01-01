import { useState } from 'react'
import { Film } from '../components/Clip'
import { Kinetic } from '../components/Kinetic'
import { Pick, PickBar } from '../components/PickList'
import { Title } from '../components/Title'
import { site } from '../config/site'
import { machineListConfirmed, machines, testSets } from '../data/machines'
import { usePicks } from '../lib/picks'

const filters = ['All', 'Soil', 'Rock'] as const

export function Rental() {
  const [ground, setGround] = useState<(typeof filters)[number]>('All')
  const { picks, toggle } = usePicks()
  const list = machines.filter((m) => ground === 'All' || m.ground === ground || m.ground === 'Soil and rock' || picks.includes(m.slug))
  const full = machineListConfirmed || site.reviewMode
  return (
    <>
      <Title>Drilling rigs and soil testing machines on rent</Title>
      <header className="wrap hero page" data-beat="rig">
        <div className="hero-in"><Kinetic as="h1">Rigs on rent</Kinetic><p className="lead">By the day, the month or the metre. With our operator or without.</p></div>
      </header>
      <div className="wrap wide"><Film name="rental" label="Visualisation: light moves over a truck-mounted drilling rig in a dark studio" /></div>
      <section className="wrap sec" data-beat="dust">
        <div className="bar-head">
          <Kinetic>{machineListConfirmed ? 'Pick your machines' : 'Which type of machine do you need?'}</Kinetic>
          <fieldset className="seg">
            <legend>Ground at your site</legend>
            {filters.map((f) => <label key={f}><input type="radio" name="ground" checked={ground === f} onChange={() => setGround(f)} /><span>{f === 'All' ? 'Not sure' : f}</span></label>)}
          </fieldset>
        </div>
        {!machineListConfirmed && <p>These are common machine types. We confirm the exact machine, its specification and availability when you enquire.</p>}
        {!machineListConfirmed && site.reviewMode && <p><mark className="fill">Sample machines with typical figures. The published site shows only the types. Send your real list, or edit src/data/machines.ts.</mark></p>}
        <ul className="rigs" aria-live="polite">
          {list.map((m) => (
            <li key={m.slug}>
              <Pick slug={m.slug} picks={picks} toggle={toggle}>
                <b>{m.name}</b>
                <span>{m.goodFor}</span>
                {full && (
                  <>
                    <span className="depth"><strong>{m.maxDepth} m</strong> usual maximum depth<i style={{ width: `${(m.maxDepth / 300) * 100}%` }} /></span>
                    <span className="spec">Hole: {m.hole}</span>
                    <span className="spec">Comes with: {m.comesWith}</span>
                  </>
                )}
              </Pick>
            </li>
          ))}
        </ul>
      </section>
      <section className="wrap beat" data-beat="soil" data-quiet>
        <div>
          <Kinetic>Field test sets</Kinetic>
          <ul className="picks">{testSets.map((t) => <li key={t.slug}><Pick slug={t.slug} picks={picks} toggle={toggle}><b>{t.name}</b>{t.text}</Pick></li>)}</ul>
        </div>
      </section>
      <PickBar picks={picks} one="machine" many="machines" />
    </>
  )
}
