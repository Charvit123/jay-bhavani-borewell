import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from './Icon'

/** One bar at the bottom of the page carries all picks to the enquiry form. */
export function PickBar({ picks, one, many }: { picks: string[]; one: string; many: string }) {
  return (
    <div className={picks.length ? 'pickbar on' : 'pickbar'} role="status">
      {picks.length > 0 && (
        <div className="wrap">
          <span>{picks.length === 1 ? `1 ${one}` : `${picks.length} ${many}`} picked</span>
          <Link className="btn" to={`/contact?pick=${picks.join(',')}`}>Continue<Icon name="arrow" /></Link>
        </div>
      )}
    </div>
  )
}

export function Pick({ slug, picks, toggle, children }: { slug: string; picks: string[]; toggle: (slug: string) => void; children: ReactNode }) {
  return (
    <label className="pick">
      <input type="checkbox" checked={picks.includes(slug)} onChange={() => toggle(slug)} />
      <span className="pick-box"><Icon name="check" size={18} /></span>
      <span className="pick-body">{children}</span>
    </label>
  )
}
