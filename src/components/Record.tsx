import { photos, record, site } from '../config/site'

/** Numbers and photos show once they are filled in src/config/site.ts. In review mode the empty places are marked. */
export function Record() {
  const shown = record.filter((r) => r.value || site.reviewMode)
  if (!shown.length) return null
  return (
    <dl className="record" data-in>
      {shown.map((r) => <div key={r.label} className={r.value ? undefined : 'todo'}><dt>{r.label}</dt><dd>{r.value ?? 'Your number'}</dd></div>)}
    </dl>
  )
}

export function Photos() {
  const shown = photos.filter((p) => p.src || site.reviewMode)
  if (!shown.length) return null
  return (
    <ul className="photos">
      {shown.map((p) => <li key={p.alt}>{p.src ? <img src={p.src} alt={p.alt} loading="lazy" /> : <div className="todo">Photo: {p.alt.toLowerCase()}</div>}</li>)}
    </ul>
  )
}
