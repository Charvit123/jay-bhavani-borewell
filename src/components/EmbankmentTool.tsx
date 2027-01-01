import { useState } from 'react'
import { embankmentBoreholes } from '../lib/boreholes'

export function EmbankmentTool() {
  const [length, setLength] = useState('0.8')
  const [height, setHeight] = useState('9')
  const r = embankmentBoreholes(Number(length), Number(height))
  return (
    <section className="tool panel">
      <div>
        <h2>How many boreholes for a high embankment?</h2>
        <p>A first estimate for bridge approaches, based on IRC:75-2015. Your engineer fixes the final number, and soft ground needs more.</p>
        <div className="row">
          <label>Embankment length, km
            <input type="number" min="0" step="0.1" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} />
          </label>
          <label>Embankment height, m
            <input type="number" min="0" step="0.5" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />
          </label>
        </div>
      </div>
      <div className="tool-out" aria-live="polite">
        {r ? (
          <>
            <p className="tool-big" key={`${r.count}-${r.depth}`}>{r.count} boreholes</p>
            <p>About {r.depth} m deep each, {r.metres} m of drilling in total. A hole can stop earlier in rock or very dense soil.</p>
          </>
        ) : (
          <p>Enter a length and a height above zero.</p>
        )}
      </div>
    </section>
  )
}
